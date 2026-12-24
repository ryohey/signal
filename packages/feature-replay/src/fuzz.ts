import type { Browser } from "playwright"
import {
  openReplayPage,
  type PageNeeds,
  type ReplayOptions,
  type Snapshot,
} from "./replay.ts"
import { diffSongStates } from "./song.ts"
import {
  type DoStep,
  type Extra,
  extrasOf,
  isSeeStep,
  needsCloud,
  type Step,
  usesTouch,
} from "./steps.ts"

// Does the same random operations in two versions of the app, side by side,
// until they show something different. It starts where a log of the feature map
// ends, so every feature gets its turn, and takes most of the operations from
// other logs with small changes. What differs is cut down to the few steps
// that are needed to see it.

export type Random = {
  chance: (probability: number) => boolean
  between: (min: number, max: number) => number
  pick: <T>(items: readonly T[]) => T
}

// mulberry32: the same seed gives the same operations again
export const createRandom = (seed: number): Random => {
  let state = seed
  const next = () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
  return {
    chance: (probability) => next() < probability,
    between: (min, max) => min + Math.floor(next() * (max - min + 1)),
    pick: (items) => items[Math.floor(next() * items.length)],
  }
}

export type Difference = {
  // what kind of thing differs, to tell findings apart
  kind: string
  lines: string[]
}

const difference = (kind: string, a: unknown, b: unknown): Difference => ({
  kind,
  lines: [`- ${JSON.stringify(a)}`, `+ ${JSON.stringify(b)}`],
})

const withoutCommon = (a: readonly string[], b: readonly string[]) => {
  const rest = [...b]
  const onlyInA = a.filter((item) => {
    const index = rest.indexOf(item)
    if (index >= 0) {
      rest.splice(index, 1)
    }
    return index < 0
  })
  return [
    ...onlyInA.map((item) => `- ${item}`),
    ...rest.map((item) => `+ ${item}`),
  ]
}

// Times, addresses of the servers, and ids that the emulators make up are
// different every time.
const withoutChance = (value: unknown): unknown =>
  JSON.parse(
    JSON.stringify(value ?? null)
      .replace(/\d+\/\d+\/\d{4}, \d+:\d+:\d+ [AP]M/g, "<time>")
      .replace(/127\.0\.0\.1:\d+/g, "<server>")
      .replace(/\/(songs|users)\/\w+/g, "/$1/<id>"),
  )

// Messages that go away on their own, at a slightly different moment.
const SHORT_MESSAGES =
  /^. (Song (created|saved|published|unpublished|deleted)|Copied.*|.*signed in.*)$/i

const COMPARED = [
  "screen",
  "dialog",
  "menu",
  "messages",
  "files",
  "errors",
  "controlTab",
  "loop",
  "playedNotes",
  "playedControls",
  "fields",
  "view",
] as const

export const compareSnapshots = (
  first: Snapshot,
  second: Snapshot,
): Difference | null => {
  const [a, b] = [first, second].map(withoutChance) as [Snapshot, Snapshot]
  const song = diffSongStates(a.song, b.song)
  if (song.length > 0) {
    return { kind: "song", lines: song }
  }
  for (const key of COMPARED) {
    if (JSON.stringify(a[key]) !== JSON.stringify(b[key])) {
      return difference(key, a[key], b[key])
    }
  }
  for (const key of ["texts", "marks"] as const) {
    const lines = withoutCommon(a[key], b[key]).filter(
      (line) => !SHORT_MESSAGES.test(line),
    )
    if (lines.length > 0) {
      return { kind: key, lines }
    }
  }
  return null
}

const POINTER_KEYS = ["at", "from", "to"] as const
const GRID = 120

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null

// The same operation a little to the side, or with other modifiers.
export const vary = (step: DoStep, random: Random): DoStep => {
  const varied = structuredClone(step) as Partial<
    Record<(typeof POINTER_KEYS)[number] | "on" | "hold", unknown>
  >
  for (const key of POINTER_KEYS) {
    const place = varied[key]
    if (!isObject(place)) {
      continue
    }
    const shift = (name: string, amount: number, max: number) => {
      const value = place[name]
      if (typeof value === "number") {
        place[name] = Math.min(max, Math.max(0, value + amount))
      }
    }
    // things that exist are found by their exact place
    const isExact =
      typeof varied.on === "string" &&
      /\.(note|point|instrument|timeSignature)$/.test(varied.on) &&
      key !== "to"
    if (!isExact && random.chance(0.6)) {
      shift("tick", random.between(-4, 4) * GRID, 9000)
    }
    if (!isExact && random.chance(0.15)) {
      shift("tick", random.between(-GRID, GRID), 9000)
    }
    if (!isExact && random.chance(0.4)) {
      shift("pitch", random.between(-4, 4), 72)
      shift("value", random.between(-30, 30), 127)
      shift("bpm", random.between(-40, 40), 310)
    }
  }
  if (
    (step.do === "click" || step.do === "drag") &&
    /^(pianoRoll|control|velocity|arrange|tempo|ruler)/.test(step.on) &&
    random.chance(0.1)
  ) {
    varied.hold = [random.pick(["Shift", "Mod", "Alt"])]
  }
  return varied as DoStep
}

// Operations that say nothing about the app, or that take real time.
const NOT_FOR_RANDOM: ((step: DoStep) => boolean)[] = [
  (s) => ["open", "visit", "account", "closeWindow", "reload"].includes(s.do),
  (s) => s.do === "wait" && s.seconds > 10,
  (s) => s.do === "desktopMenu" && s.name.startsWith("Export"),
  usesTouch,
]

// Known differences that would otherwise hide everything after them.
const KNOWN_DIFFERENCES: ((step: DoStep) => boolean)[] = [
  // main does not scroll here
  (s) =>
    s.do === "wheel" &&
    (s.on === "arrange" || s.on === "tempo") &&
    !s.hold?.some((key) => key !== "Shift"),
  (s) => s.do === "drag" && s.on === "tempo" && s.button === "middle",
  // looks different on purpose, and main closes it on other events
  (s) => "on" in s && s.on === "control.curveMenu",
  // main cannot undo a new order of the tracks
  (s) => s.do === "drag" && s.on === "trackList",
]

const isAllowed = (step: DoStep) =>
  ![...NOT_FOR_RANDOM, ...KNOWN_DIFFERENCES].some((matches) => matches(step))

const AVOIDED_TEXTS =
  /^(Export|WAV|MP3|Discord|Sign In|Sign Out|Reload|GitHub|Twitter|https?:)/

const EXTRA_OF_STEP: Partial<Record<DoStep["do"], Extra>> = {
  desktopMenu: "desktop",
  openFromDesktop: "desktop",
  chooseSoundFont: "soundFont",
}

const extraFor = (step: DoStep): Extra | undefined =>
  step.do === "midiKey" && step.on === "bluetooth"
    ? "bluetooth"
    : EXTRA_OF_STEP[step.do]

const click = (name: string, index?: number): DoStep => ({
  do: "click",
  on: "text",
  at: { name, ...(index === undefined ? {} : { index }) },
})
const key = (keys: string): DoStep => ({ do: "key", keys })

const SCREEN_OF: Record<string, string> = {
  pianoRoll: "pianoRoll",
  pianoKeys: "pianoRoll",
  control: "pianoRoll",
  velocity: "pianoRoll",
  toolbar: "pianoRoll",
  trackList: "pianoRoll",
  arrange: "arrange",
  tempo: "tempo",
}

const fits = (step: DoStep, screen: string | null) => {
  const [group] = "on" in step && step.on ? step.on.split(".") : [""]
  const expected = SCREEN_OF[group]
  return expected === undefined || expected === screen
}

const KEYS = [
  ...["Delete", "Backspace", "Escape", "Space", "Enter", "Mod+A", "Mod+C"],
  ...["Mod+X", "Mod+V", "Mod+V", "Mod+D", "Mod+Z", "Mod+Z", "Mod+Shift+Z"],
  ...["Mod+Y", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "1", "2"],
  ...["Shift+ArrowUp", "Shift+ArrowDown", "Q", "T", "Mod+1", "Mod+2", "Mod+3"],
]

const FIELD_VALUES = [0, 1, 2, 3, 12, 64, 100, 127, 128, 200, -1, "", "abc"]

const PLACES = {
  pianoRoll: ["pianoRoll", "pianoRoll.note", "velocity", "control", "ruler"],
  arrange: ["arrange", "arrange.track", "ruler"],
  tempo: ["tempo", "tempo.point", "ruler"],
}

// An operation on something that is really there, according to the song.
const inventPointerStep = (
  { screen, song, controlTab }: Snapshot,
  random: Random,
): DoStep | null => {
  if (screen === null) {
    return null
  }
  const on = random.pick(PLACES[screen])
  const tick = () => random.between(0, 60) * GRID
  const button = random.chance(0.2) ? { button: "right" as const } : {}
  const track = () =>
    `#${random.between(on === "arrange.track" ? 1 : 0, song.tracks.length - 1)}`
  const tracks = song.tracks.filter((t) => t.notes.length > 0)
  const notes = tracks.length === 0 ? [] : random.pick(tracks).notes
  const isDrag = random.chance(0.5)

  const between = <P>(point: () => P) =>
    isDrag
      ? { do: "drag", on, from: point(), to: point(), ...button }
      : {
          do: "click",
          on,
          at: point(),
          ...(random.chance(0.15) ? { times: 2 } : button),
        }

  switch (on) {
    case "pianoRoll":
      return between(() => ({
        tick: tick(),
        pitch: random.between(50, 69),
      })) as DoStep
    case "pianoRoll.note": {
      if (notes.length === 0) {
        return null
      }
      const note = random.pick(notes)
      const at = {
        tick: note.tick,
        pitch: note.pitch,
        part: random.pick(["left", "center", "right"] as const),
      }
      return isDrag
        ? {
            do: "drag",
            on,
            from: at,
            to: { tick: tick(), pitch: random.between(50, 69) },
          }
        : { do: "click", on, at, ...button }
    }
    case "velocity":
    case "control": {
      const max = controlTab === "Pitch Bend" ? 16383 : 127
      return {
        ...between(() => ({ tick: tick(), value: random.between(0, max) })),
        on: controlTab === "Velocity" ? "velocity" : "control",
      } as DoStep
    }
    case "ruler":
      return between(() => ({ tick: tick() })) as DoStep
    case "arrange":
      return between(() => ({ tick: tick(), track: track() })) as DoStep
    case "arrange.track":
      return { do: "click", on, at: { track: track() }, ...button }
    case "tempo":
      return between(() => ({
        tick: tick(),
        bpm: random.between(20, 300),
      })) as DoStep
    case "tempo.point": {
      if (song.tempo.length === 0) {
        return null
      }
      const from = { tick: random.pick(song.tempo).tick }
      return isDrag
        ? {
            do: "drag",
            on,
            from,
            to: { tick: tick(), bpm: random.between(20, 300) },
          }
        : { do: "click", on, at: from, ...button }
    }
    default:
      return null
  }
}

const chooseCandidate = (
  state: Snapshot,
  pool: readonly DoStep[],
  random: Random,
): DoStep | null => {
  if (state.menu.length > 0 && random.chance(0.8)) {
    return random.chance(0.1) ? key("Escape") : click(random.pick(state.menu))
  }
  if (state.dialog !== null && random.chance(0.9)) {
    if (state.fields.length > 0 && random.chance(0.4)) {
      return {
        do: "input",
        on: "field",
        at: { index: random.between(1, Math.min(6, state.fields.length)) },
        value: random.pick(FIELD_VALUES),
        ...(random.chance(0.4)
          ? { finish: random.pick(["Enter", "Escape", "Tab"] as const) }
          : {}),
      }
    }
    return state.buttons.length === 0 || random.chance(0.2)
      ? key(random.pick(["Escape", "Enter"]))
      : click(random.pick(state.buttons))
  }
  if (random.chance(0.2)) {
    return key(random.pick(KEYS))
  }
  if (random.chance(0.4)) {
    return inventPointerStep(state, random)
  }
  return vary(
    random.pick(pool.filter((step) => fits(step, state.screen))),
    random,
  )
}

const chooseStep = (
  state: Snapshot,
  pool: readonly DoStep[],
  random: Random,
): DoStep => {
  for (;;) {
    const step = chooseCandidate(state, pool, random)
    if (
      step !== null &&
      isAllowed(step) &&
      !(
        step.do === "click" &&
        step.on === "text" &&
        AVOIDED_TEXTS.test(step.at.name)
      )
    ) {
      return step
    }
  }
}

export type Pair = { baseline: ReplayOptions; other: ReplayOptions }

export type Outcome = {
  // the operations that were possible
  steps: DoStep[]
  difference: Difference | null
  // the last pictures, when these differ
  pictures?: readonly [Buffer, Buffer] | undefined
}

const messageOf = (e: unknown) => (e as Error).message.split("\n")[0]

const settle = async (action: Promise<unknown>): Promise<string | null> => {
  try {
    await action
    return null
  } catch (e) {
    return messageOf(e)
  }
}

// The app may need a moment longer than the page thinks to draw.
const DRAWING_ATTEMPTS = 30

// main scrolls past the end of the song while it plays, and newer versions keep
// the playhead in sight in all views when the position is moved. Nothing after
// that can be compared.
export const isPlaybackScroll = (
  difference: Difference,
  steps: readonly DoStep[],
): boolean =>
  ["view", "picture"].includes(difference.kind) &&
  steps.some(
    (s) =>
      (s.do === "click" && /^transport\./.test(s.on)) ||
      (s.do === "key" && /^(Space|Enter|R|A|D)$/.test(s.keys)),
  )

export const runSideBySide = async (
  browser: Browser,
  { baseline, other }: Pair,
  needs: PageNeeds,
  // null when there is nothing more to do
  nextStep: (state: Snapshot | null, count: number) => DoStep | null,
): Promise<Outcome> => {
  const [a, b] = await Promise.all([
    openReplayPage(browser, baseline, needs),
    openReplayPage(browser, other, needs),
  ])
  const steps: DoStep[] = []
  let pictures: Outcome["pictures"]

  const comparePictures = async (): Promise<Difference | null> => {
    for (let i = 0; i < DRAWING_ATTEMPTS; i++) {
      const [x, y] = await Promise.all([
        a.replayer.takePicture(),
        b.replayer.takePicture(),
      ])
      if (x.equals(y)) {
        return null
      }
      pictures = [x, y]
      await Promise.all([
        a.replayer.waitForPicture(),
        b.replayer.waitForPicture(),
      ])
    }
    return { kind: "picture", lines: ["the screens look different"] }
  }

  try {
    let state: Snapshot | null = null
    for (let count = 0; ; count++) {
      const step = nextStep(state, count)
      if (step === null) {
        // a dialog that is still open can make it impossible to save
        const failures = await Promise.all([
          settle(a.replayer.refreshSong()),
          settle(b.replayer.refreshSong()),
        ])
        if (failures.every((failure) => failure !== null)) {
          return { steps, difference: null }
        }
        if (failures.some((failure) => failure !== null)) {
          return {
            steps,
            difference: difference("saving", failures[0], failures[1]),
          }
        }
        const [x, y] = await Promise.all([
          a.replayer.refreshSong(),
          b.replayer.refreshSong(),
        ])
        const lines = diffSongStates(x, y)
        return {
          steps,
          difference: lines.length > 0 ? { kind: "song", lines } : null,
        }
      }
      if (["key", "tool", "screen"].includes(step.do)) {
        const [hasA, hasB] = await Promise.all([
          a.replayer.hasFocus(),
          b.replayer.hasFocus(),
        ])
        if (hasA && !hasB) {
          return { steps, difference: difference("focus", hasA, hasB) }
        }
        // main loses the focus more often, which makes shortcuts useless
        if (!hasA && hasB) {
          continue
        }
      }
      const [failedA, failedB] = await Promise.all([
        settle(a.replayer.act(step)),
        settle(b.replayer.act(step)),
      ])
      if (failedA !== null && failedB !== null) {
        continue
      }
      steps.push(step)
      if (failedA !== null || failedB !== null) {
        return { steps, difference: difference("step", failedA, failedB) }
      }
      const [x, y] = await Promise.all([
        a.replayer.takeSnapshot(),
        b.replayer.takeSnapshot(),
      ])
      const found =
        compareSnapshots(x, y) ?? (needs.draws ? await comparePictures() : null)
      if (found !== null) {
        return {
          steps,
          difference: found,
          pictures: found.kind === "picture" ? pictures : undefined,
        }
      }
      state = x
    }
  } finally {
    await Promise.all([a.close(), b.close()])
  }
}

export const needsOf = (steps: readonly Step[], draws: boolean): PageNeeds => ({
  extras: extrasOf(steps),
  usesCloud: needsCloud(steps),
  draws,
})

export const operationsOf = (steps: readonly Step[]): DoStep[] =>
  steps.filter((step): step is DoStep => !isSeeStep(step))

export const startsFrom = (steps: readonly DoStep[]) =>
  !steps.some((step) =>
    [usesTouch, ...KNOWN_DIFFERENCES].some((matches) => matches(step)),
  )

export const poolOf = (logs: readonly (readonly Step[])[]): DoStep[] =>
  logs.flatMap((log) => operationsOf(log).filter(isAllowed))

export type Session = {
  start: readonly DoStep[]
  pool: readonly DoStep[]
  length: number
  draws: boolean
  keepUnsaved: boolean
}

export const explore = (
  browser: Browser,
  pair: Pair,
  { start, pool, length, draws, keepUnsaved }: Session,
  random: Random,
): Promise<Outcome> => {
  const needs = needsOf(start, draws)
  const usable = pool.filter((step) => {
    const extra = extraFor(step)
    return extra === undefined || needs.extras.includes(extra)
  })
  // sometimes the random part begins in the middle of a log
  const kept = random.chance(0.4)
    ? start.slice(0, random.between(1, start.length))
    : start
  return runSideBySide(browser, pair, needs, (state, count) => {
    const step = kept[count]
    if (step !== undefined) {
      return step.do === "open" && keepUnsaved
        ? { ...step, keepUnsaved: true }
        : step
    }
    return state === null || count >= kept.length + length
      ? null
      : chooseStep(state, usable, random)
  })
}

export const repeat = (
  browser: Browser,
  pair: Pair,
  steps: readonly DoStep[],
  draws: boolean,
): Promise<Outcome> =>
  runSideBySide(
    browser,
    pair,
    needsOf(steps, draws),
    (_, count) => steps[count] ?? null,
  )

// Leaves out steps, first many at once and then one by one, as long as the
// same kind of thing still differs.
export const shrink = async (
  steps: readonly DoStep[],
  stillDiffers: (steps: readonly DoStep[]) => Promise<DoStep[] | null>,
  deadline: number,
): Promise<DoStep[]> => {
  let current = [...steps]
  for (
    let size = Math.ceil((current.length - 1) / 2);
    size >= 1;
    size = size === 1 ? 0 : Math.ceil(size / 2)
  ) {
    // from the end, because the last steps matter most
    for (let end = current.length; end > 1; end -= size) {
      if (Date.now() > deadline) {
        return current
      }
      const from = Math.max(1, end - size)
      const shorter = [...current.slice(0, from), ...current.slice(end)]
      if (shorter.length < current.length) {
        const kept = await stillDiffers(shorter)
        if (kept !== null) {
          current = kept
          end = Math.min(end, current.length + size)
        }
      }
    }
  }
  return current
}

// What a step does, without the exact place.
const shapeOf = (step: DoStep): string =>
  JSON.stringify(step, (key, value: unknown) =>
    ["", "do", "on", "song", "keys", "name", "button", "times", "at"].includes(
      key,
    )
      ? value
      : undefined,
  )

export type Finding = Difference & { steps: DoStep[] }

// Whether the steps contain everything that is needed for a known finding.
export const isRepeated = (
  finding: Finding,
  steps: readonly DoStep[],
  { kind }: Difference,
): boolean => {
  if (kind !== finding.kind) {
    return false
  }
  const needed = finding.steps.slice(1).map(shapeOf)
  if (needed.length === 0) {
    return shapeOf(steps[0]) === shapeOf(finding.steps[0])
  }
  let found = 0
  for (const step of steps) {
    if (found < needed.length && shapeOf(step) === needed[found]) {
      found++
    }
  }
  return found === needed.length
}
