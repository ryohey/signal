import { randomUUID } from "node:crypto"
import { readFile } from "node:fs/promises"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { type Browser, type CDPSession, chromium, type Page } from "playwright"
import {
  type Driver,
  type Location,
  type Point,
  type Rect,
  type ScreenName,
  type View,
  webDriver,
} from "./driver.ts"
import type { SentMessage, WrittenFile } from "./page/environment.ts"
import type { Gesture, KeyPress, Modifiers } from "./page/input.ts"
import { pageScripts } from "./page/runtime.ts"
import type { ElementQuery } from "./page/screen.ts"
import { checkSee, isSongKind, readSong } from "./see.ts"
import {
  diffSongStates,
  emptySongState,
  midiToSongState,
  type SongFile,
  type SongState,
  songFileToMidi,
} from "./song.ts"
import {
  type ClickStep,
  type DoStep,
  type DragStep,
  type ElementTarget,
  type Extra,
  extrasOf,
  type InputStep,
  isElementTarget,
  isSeeStep,
  needsCloud,
  needsDrawing,
  type PinchStep,
  type PointerStep,
  type SeeColorStep,
  type SeeStep,
  type Step,
  usesTouch,
  type WheelStep,
} from "./steps.ts"
import { PROJECT_HEADER } from "./targets.ts"
import { findTrackIndex } from "./tracks.ts"

export type ReplayFailure = { step: number; message: string }

export type ReplayResult = {
  failures: ReplayFailure[]
  // the song after each step; shorter than the log if the replay broke off
  trace: SongState[]
  // what `observe` found after the last step
  observation: unknown
}

export type ReplayOptions = {
  url: string
  loadSong: (name: string) => SongFile
  driver?: Driver
  screenshotPath?: string
  observe?: Omit<SeeStep, "is">
}

const TIMEOUT = 10_000
// for what the app does in real time, such as rendering sound
const LONG_TIMEOUT = 60_000

// milliseconds on the clock of the page
const FRAMES = 50
const SETTLING_TIME = 100
const DRAWING_ATTEMPTS = 10

// what the app says while it starts, in each of its languages
const INITIALIZING = [
  "Initializing",
  "Initialisation",
  "起動中",
  "啟動中",
  "Inicializácia",
]

// Builds under test have no network, so these say nothing about the app.
const EXPECTED_ERRORS = /Failed to fetch|Failed to load SoundFont/

// The sounds the app comes with. It loads them from the network, or from its
// own folder on the desktop.
const SOUND_FONT = /\/A320U(_drums)?\.sf2$/
const soundFontPath = (name: string) =>
  fileURLToPath(
    new URL(`../../../electron/assets/soundfonts/${name}`, import.meta.url),
  )
// a small one, for songs that only have drums
const OTHER_SOUND_FONT = "A320U_drums.sf2"

// the page of a phone, between the bars of the browser
const PHONE_SIZE = { width: 390, height: 664 }

// how two fingers are held, in pixels
const FINGER_DISTANCE = 80
const PIXELS_PER_TOUCH_MOVE = 10
const MILLISECONDS_PER_TOUCH_MOVE = 16
// real milliseconds in which the browser turns a tap into a click
const TAP_TIME = 50
// milliseconds a finger rests on an item of a list to pick it up
const PICK_UP_TIME = 300

const MODIFIERS = ["Mod", "Shift", "Alt"]

// real milliseconds without news after which nothing more is expected
const CLOUD_IS_QUIET = 80
// and the same in turns of the page, for when the computer is busy
const QUIET_TURNS = 10
// real milliseconds in which a SoundFont is loaded even on a busy computer
const SOUND_FONT_TIMEOUT = 10_000
const EMULATOR_PORTS = ["9099", "8080", "5001"]
const SIGNED_OUT = "Sign In"
const EXPORT = "Export MIDI"

const KEY_NAMES: Record<string, { code: string; key: string }> = {
  Space: { code: "Space", key: " " },
  ",": { code: "Comma", key: "," },
  "/": { code: "Slash", key: "/" },
  "?": { code: "Slash", key: "?" },
}

export const parseKeys = (keys: string): KeyPress => {
  const parts = keys.split("+")
  const name = parts.pop() ?? ""
  const unknown = parts.find((p) => !MODIFIERS.includes(p))
  // letters are written the way they are printed on the keyboard
  if (/^[a-z]?$/.test(name) || unknown !== undefined) {
    throw new Error(`cannot read the keys "${keys}"`)
  }
  const isShifted = parts.includes("Shift")
  const { code, key } =
    KEY_NAMES[name] ??
    (/^[A-Z]$/.test(name)
      ? { code: `Key${name}`, key: isShifted ? name : name.toLowerCase() }
      : /^[0-9]$/.test(name)
        ? { code: `Digit${name}`, key: name }
        : { code: name, key: name })
  return {
    code,
    key,
    ctrlKey: parts.includes("Mod"),
    shiftKey: isShifted || name === "?",
    altKey: parts.includes("Alt"),
  }
}

const toModifiers = (names: readonly string[] = []): Modifiers => ({
  ctrlKey: names.includes("Mod"),
  shiftKey: names.includes("Shift"),
  altKey: names.includes("Alt"),
})

export const launchBrowser = () => chromium.launch()

const centerOf = ({ x, y, width, height }: Rect): Point => ({
  x: x + width / 2,
  y: y + height / 2,
})

const pointOnSlider = (
  rect: Rect,
  { min, max }: { min: number; max: number },
  value: number,
): Point => ({
  x: rect.x + (rect.width * (value - min)) / (max - min),
  y: centerOf(rect).y,
})

const WHEEL_DELTA = {
  up: { x: 0, y: -100 },
  down: { x: 0, y: 100 },
  left: { x: -100, y: 0 },
  right: { x: 100, y: 0 },
}

type SentNote = {
  at: number
  pitch: number
  seconds: number | null
  channel: number
  velocity: number
}

// the controllers All Sound Off and All Notes Off
const ENDS_ALL_NOTES = [120, 123]

const round2 = (value: number) => Math.round(value * 100) / 100

// Notes with the time since the first one, in seconds.
const toPlayedNotes = (messages: readonly SentMessage[]): SentNote[] => {
  const notes: (SentNote & { time: number })[] = []
  const sorted = messages.toSorted((a, b) => a.at - b.at)
  for (const { at, data } of sorted) {
    const [status, pitch, velocity] = data
    const kind = status & 0xf0
    const channel = (status & 0x0f) + 1
    if (kind === 0x90 && velocity > 0) {
      const [first] = notes
      notes.push({
        time: at,
        at: first === undefined ? 0 : round2((at - first.time) / 1000),
        pitch,
        seconds: null,
        channel,
        velocity,
      })
    } else if (kind === 0x80 || kind === 0x90) {
      const note = notes.find(
        (n) => n.seconds === null && n.pitch === pitch && n.channel === channel,
      )
      if (note !== undefined) {
        note.seconds = round2((at - note.time) / 1000)
      }
    } else if (kind === 0xb0 && ENDS_ALL_NOTES.includes(pitch)) {
      for (const note of notes) {
        if (note.seconds === null && note.channel === channel) {
          note.seconds = round2((at - note.time) / 1000)
        }
      }
    }
  }
  return notes.map(({ time: _, ...note }) => note)
}

const toPlayedControls = (messages: readonly SentMessage[]) =>
  messages
    .toSorted((a, b) => a.at - b.at)
    .flatMap(({ data: [status, a, b] }) => {
      const channel = (status & 0x0f) + 1
      switch (status & 0xf0) {
        case 0xb0:
          return [{ kind: `controller ${a}`, value: b, channel }]
        case 0xc0:
          return [{ kind: "programChange", value: a, channel }]
        case 0xe0:
          return [{ kind: "pitchBend", value: (b << 7) | a, channel }]
        default:
          return []
      }
    })

// Errors from the page come with a prefix and a stack.
const readMessage = (e: unknown) =>
  (e as Error).message
    .replace(/^page\.evaluate: Error: /, "")
    .replace(/\n\s+at .*/gs, "")

type Song = { bytes: Uint8Array; fileName: string }

export type Snapshot = {
  screen: ScreenName | null
  dialog: string | null
  menu: string[]
  // the texts on the screen, from top to bottom
  texts: string[]
  // what is selected, switched on, or disabled
  marks: string[]
  fields: (string | number | boolean)[]
  // texts of the buttons in the dialog
  buttons: string[]
  view: View | null
  loop: { begin: number | null; end: number | null } | null
  controlTab: string
  messages: string[]
  files: WrittenFile[]
  playedNotes: SentNote[]
  playedControls: { kind: string; value: number; channel: number }[]
  errors: string[]
  song: SongState
  trackNames: string[]
}

export class Replayer {
  private readonly page: Page
  private readonly options: ReplayOptions
  private readonly driver: Driver
  private song: SongState = emptySongState
  private actionCount = 0
  private trackNames: string[] = []
  // the song may have changed since it was last read
  private isStale = false
  private devTools: CDPSession | null = null
  private keepUnsaved = false
  private usesCloud = false
  private extras: readonly Extra[] = []
  private readonly pageErrors: string[] = []

  constructor(page: Page, options: ReplayOptions) {
    this.page = page
    this.options = options
    this.driver = options.driver ?? webDriver
  }

  private async waitFor<T>(
    what: string,
    poll: () => Promise<T | null>,
    timeout = TIMEOUT,
  ): Promise<T> {
    const deadline = Date.now() + timeout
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

  private async press(keys: string) {
    // Synthetic key events cannot dismiss a native popover or restore focus.
    if (
      keys === "Escape" &&
      (await this.page.locator(":popover-open").count())
    ) {
      return this.page.keyboard.press("Escape")
    }
    return this.page.evaluate((k) => window.__input.press(k), parseKeys(keys))
  }

  private measure() {
    return this.page.evaluate(() => window.__screen.measure())
  }

  private has(extra: Extra) {
    return this.extras.includes(extra)
  }

  private advance(milliseconds: number) {
    return this.page.evaluate(async (ms) => {
      await window.__clock.advance(ms)
      await window.__input.settle()
    }, milliseconds)
  }

  private waitForScreen(name?: ScreenName) {
    return this.waitFor(`the ${name ?? "first"} screen`, async () => {
      await this.advance(FRAMES)
      const layout = await this.measure()
      const screen = this.driver.detectScreen(layout)
      return screen === null || (name !== undefined && name !== screen)
        ? null
        : true
    })
  }

  // Panes learn their size from the browser, a frame after it has changed.
  private async waitForLayout() {
    let last = ""
    await this.waitFor("the layout to settle", async () => {
      const layout = JSON.stringify(await this.measure())
      if (layout === last) {
        return true
      }
      last = layout
      await this.page.evaluate(async () => {
        await window.__clock.nextFrame()
        await window.__input.settle()
      })
      return null
    })
  }

  // The app covers everything with a progress dialog while it starts.
  private async waitForStart() {
    await this.waitFor("the app to start", () =>
      this.page.evaluate((texts) => {
        const isStarted =
          document.querySelector("canvas") !== null &&
          // biome-ignore lint/performance/useDomNodeTextContent: only the visible text counts
          !texts.some((text) => document.body.innerText.includes(text))
        return isStarted ? true : null
      }, INITIALIZING),
    )
    await this.page.evaluate(() => window.__clock.takeOver())
    await this.waitForScreen()
    // the store version complains that it cannot load a SoundFont
    const isComplaining = await this.page.evaluate(
      (text) => window.__screen.isVisible(text),
      "Failed to fetch",
    )
    if (isComplaining) {
      await this.perform({ do: "click", on: "text", at: { name: "Close" } })
      await this.advance(FRAMES)
    }
  }

  // The shortcut for saving writes to the cloud while somebody is signed in.
  private async exportSong() {
    await this.page.evaluate(() => window.__environment.startReadingBack(true))
    const isMenuOpen = await this.page.evaluate(
      (text) => window.__screen.isVisible(text),
      EXPORT,
    )
    for (const name of isMenuOpen ? [EXPORT] : ["File", EXPORT]) {
      await this.perform({ do: "click", on: "text", at: { name } })
      await this.advance(FRAMES)
    }
  }

  async readSong(): Promise<SongState> {
    const isSignedIn =
      this.usesCloud &&
      !(await this.page.evaluate(
        (text) => window.__screen.isVisible(text),
        SIGNED_OUT,
      ))
    if (isSignedIn) {
      await this.exportSong()
    } else if (this.has("desktop")) {
      await this.page.evaluate(async () => {
        window.__environment.startReadingBack()
        window.__desktop.chooseMenu("Save")
        await window.__input.settle()
      })
    } else {
      await this.page.evaluate(() => {
        window.__environment.startReadingBack()
        return window.__input.pressSave()
      })
    }
    const bytes = await this.waitFor("the song to be saved", () =>
      this.page.evaluate(() => window.__environment.readSavedFile()),
    )
    return midiToSongState(new Uint8Array(bytes))
  }

  async refreshSong() {
    if (this.isStale) {
      this.song = await this.readSong()
      this.isStale = false
    }
    return this.song
  }

  private loadSong(name: string): Song {
    return {
      bytes: songFileToMidi(this.options.loadSong(name)),
      fileName: `${name}.mid`,
    }
  }

  private async provideFile(name: string) {
    const { bytes, fileName } = this.loadSong(name)
    await this.page.evaluate(
      ([file, content]) => window.__environment.provideFile(file, content),
      [fileName, [...bytes]] as [string, number[]],
    )
    return midiToSongState(bytes)
  }

  private async open(name: string) {
    await this.waitForStart()
    const expected = await this.provideFile(name)
    this.trackNames = expected.tracks.map((t) => t.name)
    if (this.has("desktop")) {
      await this.page.evaluate(() => window.__desktop.chooseMenu("Open"))
    } else {
      await this.press("Mod+O")
    }
    await this.waitFor(`the song "${name}" to open`, async () => {
      await this.advance(FRAMES)
      this.song = await this.readSong()
      return JSON.stringify(this.song.tracks.map((t) => [t.name, t.notes])) ===
        JSON.stringify(expected.tracks.map((t) => [t.name, t.notes]))
        ? true
        : null
    })
    await this.waitForScreen()
    // nothing that happened while the app started belongs to the log
    await this.page.evaluate(() => {
      window.__environment.errors.length = 0
      window.__environment.takeMessages()
      window.__environment.takeSentMessages("played.notes")
      window.__environment.takeSentMessages("played.controls")
      window.__environment.takeWrittenFiles()
    })
  }

  private toQuery(target: ElementTarget): ElementQuery {
    return "at" in target && "track" in target.at
      ? {
          on: target.on as Extract<
            ElementTarget,
            { at: { track: string } }
          >["on"],
          at: {
            // the conductor track is not in the list
            trackIndex: findTrackIndex(target.at.track, this.trackNames) - 1,
          },
        }
      : (target as ElementQuery)
  }

  private find(target: ElementTarget) {
    // only what identifies the element, not the whole step
    const query = this.toQuery(
      ("at" in target
        ? { on: target.on, at: target.at }
        : { on: target.on }) as ElementTarget,
    )
    return this.page.evaluate((q) => window.__screen.find(q), query)
  }

  private async pointAt(target: ElementTarget): Promise<Point> {
    const { rect, range, value } = await this.find(target)
    if (range !== null) {
      return pointOnSlider(rect, range, Number(value))
    }
    // the middle of a track belongs to its buttons
    return target.on === "trackList"
      ? { x: rect.x + rect.width / 2, y: rect.y + rect.height * 0.25 }
      : centerOf(rect)
  }

  private async locate(step: PointerStep): Promise<Location> {
    return this.driver.locate(
      step,
      await this.measure(),
      this.song,
      this.trackNames,
    )
  }

  private async locateStep(
    step: ClickStep | DragStep | WheelStep,
  ): Promise<Location> {
    if (step.do === "drag" && (step.on === "trackList" || step.on === "text")) {
      return {
        path: [
          await this.pointAt({ on: step.on, at: step.from } as ElementTarget),
          await this.pointAt({ on: step.on, at: step.to } as ElementTarget),
        ],
        surface: null,
      }
    }
    return isElementTarget(step)
      ? { path: [await this.pointAt(step)], surface: null }
      : this.locate(step as PointerStep)
  }

  private point(gesture: Partial<Gesture> & Location) {
    const noModifiers = toModifiers()
    return this.page.evaluate((g) => window.__input.pointer(g), {
      button: "left",
      times: 1,
      modifiers: noModifiers,
      modifiersWhileMoving: noModifiers,
      restAtEnd: 0,
      ...gesture,
    } satisfies Gesture)
  }

  // Real touches, because the browser decides what they turn into: a click
  // after a tap, or scrolling, which takes the finger away from the page.
  // `paths` has one path per finger.
  private async touch(
    paths: readonly (readonly [Point, Point])[],
    restFor = 0,
    restAtEnd = 0,
  ) {
    const devTools =
      this.devTools ?? (await this.page.context().newCDPSession(this.page))
    this.devTools = devTools
    const distance = Math.max(
      ...paths.map(([from, to]) => Math.hypot(to.x - from.x, to.y - from.y)),
    )
    const moves =
      distance === 0
        ? 0
        : Math.max(4, Math.ceil(distance / PIXELS_PER_TOUCH_MOVE))
    const send = async (
      type: "touchStart" | "touchMove" | "touchEnd",
      touchPoints: { x: number; y: number; id: number }[],
    ) => {
      await devTools.send("Input.dispatchTouchEvent", { type, touchPoints })
      await this.advance(MILLISECONDS_PER_TOUCH_MOVE)
    }
    const pointsAt = (ratio: number) =>
      paths.map(([from, to], id) => ({
        id,
        x: Math.round(from.x + (to.x - from.x) * ratio),
        y: Math.round(from.y + (to.y - from.y) * ratio),
      }))

    // one finger after the other, as nobody puts them down at the same time
    for (let count = 1; count <= paths.length; count++) {
      await send("touchStart", pointsAt(0).slice(0, count))
    }
    await this.advance(restFor)
    for (let i = 1; i <= moves; i++) {
      await send("touchMove", pointsAt(i / moves))
    }
    await this.advance(restAtEnd)
    await send("touchEnd", [])
    await this.page.waitForTimeout(TAP_TIME)
    await this.advance(0)
  }

  private async touchPath(
    { path, surface }: Location,
    fingers: 1 | 2,
    restFor = 0,
    restAtEnd = 0,
  ) {
    await this.checkPath(path, surface)
    const from = path[0]
    const to = path[path.length - 1]
    if (fingers === 1) {
      return this.touch([[from, to]], restFor, restAtEnd)
    }
    const beside = ({ x, y }: Point, side: number) => ({
      x: x + (side * FINGER_DISTANCE) / 2,
      y,
    })
    return this.touch(
      [-1, 1].map((side) => [beside(from, side), beside(to, side)] as const),
      0,
      restAtEnd,
    )
  }

  private async pinch(step: PinchStep) {
    const { path, surface } = await this.locate(step)
    await this.checkPath(path, surface)
    const [center] = path
    // the smaller distance is the usual one
    const before = FINGER_DISTANCE / Math.min(1, step.scale)
    const finger = (side: number, distance: number) => {
      const offset = (side * distance) / 2
      return step.direction === "horizontal"
        ? { x: center.x + offset, y: center.y }
        : { x: center.x, y: center.y + offset }
    }
    return this.touch(
      [-1, 1].map(
        (side) =>
          [finger(side, before), finger(side, before * step.scale)] as const,
      ),
    )
  }

  private checkPath(path: Point[], surface: Rect | null) {
    return this.page.evaluate(([p, s]) => window.__input.checkPath(p, s), [
      path,
      surface,
    ] as const)
  }

  private async input(step: InputStep) {
    const target = (
      "at" in step ? { on: step.on, at: step.at } : { on: step.on }
    ) as ElementTarget
    const { rect, range } = await this.find(target)
    if (range !== null) {
      const at = pointOnSlider(rect, range, Number(step.value))
      return this.point({ path: [at], surface: null })
    }
    return this.page.evaluate(
      async ([at, value, finish]) => {
        await window.__input.focusAt(at)
        await window.__input.fill(value, finish)
      },
      [
        centerOf(rect),
        String(step.value),
        step.finish === undefined ? null : parseKeys(step.finish),
      ] as const,
    )
  }

  private async playMidiKey({
    pitch,
    velocity,
    channel,
    seconds,
    on,
  }: Extract<DoStep, { do: "midiKey" }>) {
    const send = (data: number[]) =>
      this.page.evaluate(
        ([d, isBluetooth]) =>
          (isBluetooth ? window.__bluetooth : window.__environment).sendToInput(
            d,
          ),
        [data, on === "bluetooth"] as const,
      )
    await send([0x90 | (channel - 1), pitch, velocity])
    await this.advance(seconds * 1000)
    await send([0x80 | (channel - 1), pitch, 0])
  }

  // The cloud answers in real time.
  private waitForCloud() {
    let turns = 0
    return this.waitFor("the cloud to answer", async () => {
      await this.page.waitForLoadState()
      const quietFor = await this.page.evaluate(() => {
        window.__clock.takeOver()
        return window.__cloud.quietFor()
      })
      await this.advance(FRAMES)
      const isQuiet = quietFor !== null && quietFor > CLOUD_IS_QUIET
      turns = isQuiet ? turns + 1 : 0
      return turns >= QUIET_TURNS ? true : null
    })
  }

  private async reload() {
    this.pageErrors.push(...(await this.takeErrors()))
    await this.page.reload()
    if (new URL(this.page.url()).pathname === "/edit") {
      await this.waitForStart()
    }
  }

  private async perform(step: DoStep) {
    switch (step.do) {
      case "open":
        this.keepUnsaved = this.usesCloud || (step.keepUnsaved ?? false)
        return this.open(step.song)
      case "screen":
        await this.press(this.driver.screenKey[step.name])
        return this.waitForScreen(step.name)
      case "tool":
        return this.press(this.driver.toolKey[step.name])
      case "key":
        return this.press(step.keys)
      case "wait":
        return this.advance(step.seconds * 1000)
      case "chooseFile":
        await this.provideFile(step.song)
        return
      case "chooseSoundFont": {
        const bytes = await readFile(soundFontPath(OTHER_SOUND_FONT))
        return this.page.evaluate(
          ([name, content]) => window.__environment.provideFile(name, content),
          [`${step.name}.sf2`, [...bytes]] as [string, number[]],
        )
      }
      case "desktopMenu":
        return this.page.evaluate(
          (name) => window.__desktop.chooseMenu(name),
          step.name,
        )
      case "openFromDesktop": {
        const { bytes, fileName } = this.loadSong(step.song)
        return this.page.evaluate(
          ([name, content]) => window.__desktop.openFromDesktop(name, content),
          [fileName, [...bytes]] as [string, number[]],
        )
      }
      case "closeWindow":
        return this.page.evaluate(() => window.__environment.closeWindow())
      case "cancelFileDialog":
        return this.page.evaluate(() =>
          window.__environment.cancelNextFileDialog(),
        )
      case "dropFile": {
        const { bytes, fileName } = this.loadSong(step.song)
        return this.page.evaluate(
          ([file, content]) => window.__environment.dropFile(file, content),
          [fileName, [...bytes]] as [string, number[]],
        )
      }
      case "answer":
        return this.page.evaluate(
          (ok) => window.__environment.answerNext(ok),
          step.with === "ok",
        )
      case "account":
        return this.page.evaluate(
          (name) => window.__cloud.chooseAccount(name),
          step.name,
        )
      case "reload":
        return this.reload()
      case "midiKey":
        return this.playMidiKey(step)
      case "input":
        return this.input(step)
      case "wheel": {
        const { path } = await this.locateStep(step)
        const delta = WHEEL_DELTA[step.direction]
        const modifiers = toModifiers(step.hold)
        return this.page.evaluate(
          ([at, d, notches, m]) => window.__input.wheel(at, d, notches, m),
          [
            path[0],
            // browsers turn the wheel sideways while Shift is held
            modifiers.shiftKey ? { x: delta.y, y: delta.x } : delta,
            step.notches ?? 1,
            modifiers,
          ] as const,
        )
      }
      case "pinch":
        return this.pinch(step)
      case "click":
        if (step.fingers !== undefined) {
          const location = await this.locateStep(step)
          for (let i = 0; i < (step.times ?? 1); i++) {
            await this.touchPath(location, step.fingers)
          }
          return
        }
        return this.point({
          ...(await this.locateStep(step)),
          button: step.button ?? "left",
          times: step.times ?? 1,
          modifiers: toModifiers(step.hold),
        })
      case "drag": {
        const restAtEnd = (step.restAtEnd ?? 0) * 1000
        if (step.fingers !== undefined) {
          return this.touchPath(
            await this.locateStep(step),
            step.fingers,
            // moving right away scrolls the list
            isElementTarget(step) ? PICK_UP_TIME : 0,
            restAtEnd,
          )
        }
        return this.point({
          ...(await this.locateStep(step)),
          button: step.button ?? "left",
          modifiers: toModifiers(step.hold),
          modifiersWhileMoving: toModifiers(step.holdWhileMoving ?? step.hold),
          restAtEnd,
        })
      }
    }
  }

  // The colour of one pixel, as it appears on the screen.
  private async readColor(step: SeeColorStep) {
    let at: Point
    if (isElementTarget(step)) {
      const { rect } = await this.find(step)
      // the middle would be on a letter or an icon
      at = { x: rect.x + rect.width / 2, y: rect.y + 3 }
    } else {
      const { path } = await this.locate({ ...step, do: "click" })
      at = path[0]
    }
    const picture = await this.page.screenshot({
      clip: { x: Math.floor(at.x), y: Math.floor(at.y), width: 1, height: 1 },
    })
    return this.page.evaluate(async (data) => {
      const image = new Image()
      image.src = `data:image/png;base64,${data}`
      await image.decode()
      const context = new OffscreenCanvas(1, 1).getContext("2d")
      context?.drawImage(image, 0, 0)
      const pixel = context?.getImageData(0, 0, 1, 1).data ?? []
      return `#${[...pixel.slice(0, 3)]
        .map((channel) => channel.toString(16).padStart(2, "0"))
        .join("")}`
    }, picture.toString("base64"))
  }

  // What a check would find now.
  async read(target: Omit<SeeStep, "is">): Promise<unknown> {
    const step = target as SeeStep
    if (isSongKind(step.see)) {
      return readSong(
        step as Extract<SeeStep, { see: `song.${string}` }>,
        await this.refreshSong(),
        this.trackNames,
      )
    }
    switch (step.see) {
      case "value":
        return this.page.evaluate(
          (q) => window.__screen.readValue(q),
          this.toQuery({
            on: step.on,
            ...("at" in step ? { at: step.at } : {}),
          } as ElementTarget),
        )
      case "color":
        return this.readColor(step)
      case "window":
        return this.page.evaluate(() =>
          window.__environment.isWindowOpen() ? "open" : "closed",
        )
      case "exportedSound":
        return this.waitFor(
          "the sound to be exported",
          async () => {
            await this.advance(FRAMES)
            return this.page.evaluate(() =>
              window.__environment.readExportedSound(),
            )
          },
          LONG_TIMEOUT,
        )
      case "visible":
        return this.page.evaluate(
          (text) => window.__screen.isVisible(text),
          step.text,
        )
      case "screen":
        return this.driver.detectScreen(await this.measure())
      case "view":
        return this.driver.readView(await this.measure(), this.song)
      case "loop":
        return this.driver.readLoop(await this.measure(), this.song)
      case "dialog":
        return this.page.evaluate(() => window.__screen.readDialog())
      case "menu":
        return this.page.evaluate(() => window.__screen.readMenu())
      case "eventList":
        return this.page.evaluate(() => window.__screen.readEventList())
      case "messages":
        return this.page.evaluate(() => window.__environment.takeMessages())
      case "opened":
        return this.page.evaluate(() => window.__cloud.takeOpenedPages())
      case "copied":
        return this.page.evaluate(async () =>
          window.__cloud.withoutIds(await navigator.clipboard.readText()),
        )
      case "cloudFiles":
        return this.page.evaluate(() => window.__screen.readCloudFiles())
      case "files":
        return this.page.evaluate(() => window.__environment.takeWrittenFiles())
      case "played.notes":
      case "played.controls": {
        const messages = await this.page.evaluate(
          (reader) => window.__environment.takeSentMessages(reader),
          step.see,
        )
        return step.see === "played.notes"
          ? toPlayedNotes(messages)
          : toPlayedControls(messages)
      }
    }
  }

  private async check(step: SeeStep): Promise<string | null> {
    let message = checkSee(step, await this.read(step))
    // on a busy computer a picture appears later than the page thinks
    for (
      let i = 0;
      step.see === "color" && message !== null && i < DRAWING_ATTEMPTS;
      i++
    ) {
      await this.page.waitForTimeout(FRAMES)
      await this.advance(FRAMES)
      message = checkSee(step, await this.read(step))
    }
    return message
  }

  private takeErrors() {
    return this.page.evaluate(() => window.__environment.errors.splice(0))
  }

  prepare({ extras, usesCloud }: PageNeeds) {
    this.extras = extras
    this.usesCloud = usesCloud
  }

  // Performs a step and waits until the app has nothing left to do.
  async act(step: DoStep): Promise<SongState> {
    // Seeded again for every step, so that a version that needs more random
    // numbers in one step still gets the same ones in the next.
    this.actionCount++
    await this.page.evaluate(
      (seed) => window.__environment.seedRandom(seed),
      this.actionCount,
    )
    await this.perform(step)
    // lets the app do what it has put off
    if (this.usesCloud) {
      await this.waitForCloud()
    }
    await this.advance(SETTLING_TIME)
    await this.waitForLayout()
    this.isStale = true
    if (!this.keepUnsaved) {
      await this.refreshSong()
    }
    return this.song
  }

  // Everything a user could tell two versions apart by, except the picture.
  async takeSnapshot(): Promise<Snapshot> {
    const layout = await this.measure()
    const shown = await this.page.evaluate(() => ({
      dialog: window.__screen.readDialog(),
      menu: window.__screen.readMenu(),
      ...window.__screen.readEverything(),
      messages: window.__environment.takeMessages(),
      files: window.__environment.takeWrittenFiles(),
      sent: window.__environment.takeSentMessages("played.notes"),
      errors: window.__environment.errors.splice(0),
    }))
    const { sent, errors, ...rest } = shown
    const screen = this.driver.detectScreen(layout)
    return {
      ...rest,
      screen,
      view: this.readOrNull(() => this.driver.readView(layout, this.song)),
      loop: this.readOrNull(() => this.driver.readLoop(layout, this.song)),
      controlTab: screen === "pianoRoll" ? layout.controlTab : "",
      playedNotes: toPlayedNotes(sent),
      playedControls: toPlayedControls(sent),
      errors: errors.filter((message) => !EXPECTED_ERRORS.test(message)),
      song: this.song,
      trackNames: this.trackNames,
    }
  }

  // The scroll bars are left out, their thumbs changed on purpose.
  takePicture() {
    return this.page.screenshot({ mask: [this.page.locator(".ScrollBar")] })
  }

  // Shortcuts only work while something in the page has the focus.
  hasFocus() {
    return this.page.evaluate(
      () =>
        document.activeElement !== null &&
        document.activeElement !== document.body,
    )
  }

  // Time has to pass in the page too, or a frame that is due is never drawn.
  waitForPicture() {
    return this.page.waitForTimeout(FRAMES).then(() => this.advance(FRAMES))
  }

  // the ruler cannot be read when it is zoomed in too far
  private readOrNull<T>(read: () => T): T | null {
    try {
      return read()
    } catch {
      return null
    }
  }

  // Loading a SoundFont takes real time, which the clock of the page cannot
  // shorten, and the app selects it only afterwards.
  private async checkWhenLoaded(step: SeeStep): Promise<string | null> {
    const deadline = Date.now() + SOUND_FONT_TIMEOUT
    for (;;) {
      const message = await this.check(step)
      if (
        message === null ||
        step.see !== "value" ||
        !this.has("soundFont") ||
        Date.now() > deadline
      ) {
        return message
      }
      await this.waitForPicture()
    }
  }

  async run(
    steps: readonly Step[],
    observed?: Omit<SeeStep, "is">,
  ): Promise<ReplayResult> {
    const failures: ReplayFailure[] = []
    const trace: SongState[] = []
    let observation: unknown

    for (const [index, step] of steps.entries()) {
      try {
        if (isSeeStep(step)) {
          const message = await this.checkWhenLoaded(step)
          if (message !== null) {
            failures.push({ step: index, message })
          }
        } else {
          await this.act(step)
        }
        trace.push(this.song)
      } catch (e) {
        failures.push({ step: index, message: readMessage(e) })
        break
      }
    }
    if (observed !== undefined && failures.length === 0) {
      observation = await this.read(observed)
    }

    for (const message of [...this.pageErrors, ...(await this.takeErrors())]) {
      if (!EXPECTED_ERRORS.test(message)) {
        failures.push({ step: trace.length - 1, message: `page: ${message}` })
      }
    }
    return { failures, trace, observation }
  }
}

export type PageNeeds = {
  extras: readonly Extra[]
  usesCloud: boolean
  draws: boolean
  hasTouch?: boolean
}

export type ReplayPage = {
  replayer: Replayer
  page: Page
  close: () => Promise<void>
}

// Every replay gets a page of its own, so logs cannot affect each other.
export const openReplayPage = async (
  browser: Browser,
  options: ReplayOptions,
  needs: PageNeeds,
): Promise<ReplayPage> => {
  const { extras, usesCloud, draws, hasTouch = false } = needs
  const isPhone = extras.includes("phone")
  const context = await browser.newContext({
    viewport: isPhone ? PHONE_SIZE : { width: 1280, height: 800 },
    locale: "en-US",
    hasTouch: hasTouch || isPhone,
    serviceWorkers: "block",
    // everybody would see the songs that other replays publish
    ...(usesCloud
      ? { extraHTTPHeaders: { [PROJECT_HEADER]: `replay-${randomUUID()}` } }
      : {}),
  })
  try {
    const page = await context.newPage()
    await page.route(
      (url) =>
        url.origin !== new URL(options.url).origin &&
        !(usesCloud && EMULATOR_PORTS.includes(url.port)),
      (route) => route.abort(),
    )
    if (extras.includes("soundFont")) {
      await page.route(SOUND_FONT, (route) =>
        route.fulfill({
          path: soundFontPath(path.basename(route.request().url())),
          headers: { "Access-Control-Allow-Origin": "*" },
        }),
      )
    }
    for (const script of pageScripts({ draws, extras })) {
      await page.addInitScript(script)
    }
    await page.goto(options.url)
    const replayer = new Replayer(page, options)
    replayer.prepare(needs)
    return { replayer, page, close: () => context.close() }
  } catch (e) {
    await context.close()
    throw e
  }
}

export const replay = async (
  browser: Browser,
  steps: readonly Step[],
  options: ReplayOptions,
): Promise<ReplayResult> => {
  const { replayer, page, close } = await openReplayPage(browser, options, {
    extras: extrasOf(steps),
    usesCloud: needsCloud(steps),
    hasTouch: steps.some(usesTouch),
    draws:
      options.screenshotPath !== undefined ||
      needsDrawing(steps) ||
      options.observe?.see === "color",
  })
  try {
    const result = await replayer.run(steps, options.observe)
    if (options.screenshotPath !== undefined) {
      await page.waitForTimeout(200)
      await page.screenshot({ path: options.screenshotPath })
    }
    return result
  } finally {
    await close()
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
