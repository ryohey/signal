import { type Browser, chromium, type Page } from "playwright"
import { type Driver, type ScreenName, webDriver } from "./driver.ts"
import {
  installRuntime,
  type KeyPress,
  type Modifiers,
  skipDrawing,
} from "./page.ts"
import { checkSee } from "./see.ts"
import {
  diffSongStates,
  midiToSongState,
  type SongFile,
  type SongState,
  songFileToMidi,
} from "./song.ts"
import { isSeeStep, type Step } from "./steps.ts"

export type ReplayFailure = { step: number; message: string }

export type ReplayResult = {
  failures: ReplayFailure[]
  // the song after each step; shorter than the log if the replay broke off
  trace: SongState[]
  trackNames: string[]
}

export type ReplayOptions = {
  url: string
  loadSong: (name: string) => SongFile
  driver?: Driver
  screenshotPath?: string
}

const TIMEOUT = 10_000

// Builds under test have no network, so these say nothing about the app.
const EXPECTED_ERRORS = /Failed to fetch|Failed to load SoundFont/

const MODIFIERS = ["Mod", "Shift", "Alt"]

export const parseKeys = (keys: string): KeyPress => {
  const parts = keys.split("+")
  const name = parts.pop() ?? ""
  const unknown = parts.find((p) => !MODIFIERS.includes(p))
  if (name === "" || unknown !== undefined) {
    throw new Error(`cannot read the keys "${keys}"`)
  }
  const code = /^[A-Z]$/.test(name)
    ? `Key${name}`
    : /^[0-9]$/.test(name)
      ? `Digit${name}`
      : name
  return {
    code,
    ctrlKey: parts.includes("Mod"),
    shiftKey: parts.includes("Shift"),
    altKey: parts.includes("Alt"),
  }
}

const toModifiers = (names: readonly string[] = []): Modifiers => ({
  ctrlKey: names.includes("Mod"),
  shiftKey: names.includes("Shift"),
  altKey: names.includes("Alt"),
})

export const launchBrowser = () => chromium.launch()

class Replayer {
  private readonly page: Page
  private readonly options: ReplayOptions
  private readonly driver: Driver
  private trackNames: string[] = []

  constructor(page: Page, options: ReplayOptions) {
    this.page = page
    this.options = options
    this.driver = options.driver ?? webDriver
  }

  private async waitFor<T>(
    what: string,
    poll: () => Promise<T | null>,
  ): Promise<T> {
    const deadline = Date.now() + TIMEOUT
    for (;;) {
      const value = await poll()
      if (value !== null) {
        return value
      }
      if (Date.now() > deadline) {
        throw new Error(`timed out waiting for ${what}`)
      }
      await this.page.waitForTimeout(5)
    }
  }

  private press(keys: string) {
    return this.page.evaluate((k) => window.__replay.press(k), parseKeys(keys))
  }

  private measure() {
    return this.page.evaluate(() => window.__replay.measure())
  }

  // Also waits for overlays such as the one shown while the app starts.
  private waitForScreen(name?: ScreenName) {
    return this.waitFor(`the ${name ?? "first"} screen`, async () => {
      const layout = await this.measure()
      const surface = this.driver.getSurface(layout)
      if (
        surface === null ||
        (name !== undefined && name !== this.driver.detectScreen(layout))
      ) {
        return null
      }
      return (await this.page.evaluate(
        (rect) => window.__replay.isReachable(rect),
        surface,
      ))
        ? true
        : null
    })
  }

  // Newly mounted canvases are laid out in animation frames.
  private async waitForFrames() {
    await this.page.evaluate(async () => {
      for (let i = 0; i < 3; i++) {
        await new Promise((resolve) => requestAnimationFrame(resolve))
      }
      await window.__replay.settle()
    })
  }

  async readSong(): Promise<SongState> {
    await this.press("Mod+S")
    const bytes = await this.waitFor("the song to be saved", () =>
      this.page.evaluate(() => window.__replay.readSavedFile()),
    )
    return midiToSongState(new Uint8Array(bytes))
  }

  private async open(name: string) {
    const midi = songFileToMidi(this.options.loadSong(name))
    const expected = midiToSongState(midi)
    this.trackNames = expected.tracks.map((t) => t.name)
    await this.waitForScreen()
    await this.page.evaluate(
      (bytes) => window.__replay.provideFile(bytes),
      [...midi],
    )
    // The shortcut does nothing until the app has finished starting, so ask
    // again. This is preparation, not part of the recorded operations.
    await this.waitFor(`the song "${name}" to open`, async () => {
      await this.press("Mod+O")
      await this.waitForFrames()
      const actual = await this.readSong()
      return JSON.stringify(actual.tracks.map((t) => [t.name, t.notes])) ===
        JSON.stringify(expected.tracks.map((t) => [t.name, t.notes]))
        ? true
        : null
    })
    await this.waitForScreen()
    await this.waitForFrames()
    await this.page.evaluate(() => {
      window.__replay.errors.length = 0
    })
  }

  private async perform(step: Exclude<Step, { see: string }>, song: SongState) {
    switch (step.do) {
      case "open":
        return this.open(step.song)
      case "screen":
        await this.press(this.driver.screenKey[step.name])
        await this.waitForScreen(step.name)
        return this.waitForFrames()
      case "tool":
        return this.press(this.driver.toolKey[step.name])
      case "key":
        return this.press(step.keys)
      case "input":
        return this.page.evaluate(
          ([selector, value]) => window.__replay.input(selector, value),
          [this.driver.tempoInputSelector, String(step.value)] as const,
        )
      case "wheel": {
        const [at] = this.driver.locate(
          step,
          await this.measure(),
          song,
          this.trackNames,
        )
        return this.page.evaluate(
          ([point, deltaY]) => window.__replay.wheel(point, deltaY),
          [at, step.direction === "up" ? -100 : 100] as const,
        )
      }
      case "click":
      case "drag": {
        const path = this.driver.locate(
          step,
          await this.measure(),
          song,
          this.trackNames,
        )
        const held = toModifiers(step.hold)
        const heldWhileMoving =
          step.do === "drag" && step.holdWhileMoving !== undefined
            ? toModifiers(step.holdWhileMoving)
            : held
        return this.page.evaluate(
          ([p, down, moving]) => window.__replay.pointer(p, down, moving),
          [path, held, heldWhileMoving] as const,
        )
      }
    }
  }

  async run(steps: readonly Step[]): Promise<ReplayResult> {
    const failures: ReplayFailure[] = []
    const trace: SongState[] = []
    let song: SongState = { tempo: [], tracks: [] }

    for (const [index, step] of steps.entries()) {
      try {
        if (isSeeStep(step)) {
          const message = checkSee(step, song, this.trackNames)
          if (message !== null) {
            failures.push({ step: index, message })
          }
        } else {
          await this.perform(step, song)
          song = await this.readSong()
        }
        trace.push(song)
      } catch (e) {
        failures.push({ step: index, message: (e as Error).message })
        break
      }
    }

    const errors = await this.page.evaluate(() => window.__replay.errors)
    for (const message of errors) {
      if (!EXPECTED_ERRORS.test(message)) {
        failures.push({ step: trace.length - 1, message: `page: ${message}` })
      }
    }
    return { failures, trace, trackNames: this.trackNames }
  }
}

// Every replay gets a page of its own, so logs cannot affect each other.
export const replay = async (
  browser: Browser,
  steps: readonly Step[],
  options: ReplayOptions,
): Promise<ReplayResult> => {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    locale: "en-US",
    serviceWorkers: "block",
  })
  try {
    const page = await context.newPage()
    await page.route(
      (url) => url.origin !== new URL(options.url).origin,
      (route) => route.abort(),
    )
    await page.addInitScript(installRuntime)
    if (options.screenshotPath === undefined) {
      await page.addInitScript(skipDrawing)
    }
    await page.goto(options.url)
    const result = await new Replayer(page, options).run(steps)
    if (options.screenshotPath !== undefined) {
      await page.waitForTimeout(200)
      await page.screenshot({ path: options.screenshotPath })
    }
    return result
  } finally {
    await context.close()
  }
}

export type TraceDifference = { step: number; lines: string[] }

// The first step after which two versions hold a different song.
export const compareTraces = (
  baseline: readonly SongState[],
  actual: readonly SongState[],
): TraceDifference | null => {
  const length = Math.max(baseline.length, actual.length)
  for (let step = 0; step < length; step++) {
    const a = baseline[step]
    const b = actual[step]
    if (a === undefined || b === undefined) {
      return { step, lines: ["one of the versions stopped here"] }
    }
    const lines = diffSongStates(a, b)
    if (lines.length > 0) {
      return { step, lines }
    }
  }
  return null
}

// Replays the log once per operation, each time leaving that operation out.
// If the log still passes, nothing in it would notice the operation breaking.
export const findUncheckedSteps = async (
  steps: readonly Step[],
  run: (steps: readonly Step[]) => Promise<ReplayResult>,
): Promise<number[]> => {
  const candidates = [...steps.entries()].flatMap(([index, step]) =>
    isSeeStep(step) || step.do === "open" ? [] : [index],
  )
  const results = await Promise.all(
    candidates.map(async (index) => {
      const { failures } = await run(steps.filter((_, i) => i !== index))
      return failures.length === 0 ? [index] : []
    }),
  )
  return results.flat()
}
