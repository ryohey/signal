import type { SongState } from "./song.ts"
import type { PointerStep } from "./steps.ts"
import { findTrackByShownName, findTrackIndex } from "./tracks.ts"

// A driver knows where things are on the screen of one generation of the app.
// It only converts: no retries, no fixing of positions. When a log stops
// working on a new version, the driver is the place to change, not the log.
// Things that are not drawn on a canvas are found in page/screen.ts instead.

export type Rect = { x: number; y: number; width: number; height: number }
export type Point = { x: number; y: number }
export type ScreenName = "pianoRoll" | "arrange" | "tempo"

export type ScreenLayout = {
  canvases: Rect[]
  selectables: Rect[] // elements that carry a data-selected attribute
  // what the ruler shows, in pixels from the beginning of the song
  ruler: {
    bars: { bar: number; x: number }[]
    loop: { begin: number | null; end: number | null }
    scroll: number
  } | null
  controlTab: string
  editedTrackName: string | null
}

// The path of the pointer: one point for a click, two for a drag. A gesture on
// a canvas has to stay on its surface.
export type Location = { path: Point[]; surface: Rect | null }

export type View = {
  fromTick: number
  toTick: number
  highestPitch?: number
  lowestPitch?: number
}

export type Driver = {
  getSurface: (layout: ScreenLayout) => Rect | null
  detectScreen: (layout: ScreenLayout) => ScreenName | null
  screenKey: Record<ScreenName, string>
  toolKey: Record<"pencil" | "selection", string>
  // `trackNames` are the names at the time the song was opened
  locate: (
    step: PointerStep,
    layout: ScreenLayout,
    song: SongState,
    trackNames: readonly string[],
  ) => Location
  readView: (layout: ScreenLayout, song: SongState) => View
  readLoop: (
    layout: ScreenLayout,
    song: SongState,
  ) => { begin: number | null; end: number | null }
}

const TIMEBASE = 480
const DEFAULT_PIXELS_PER_TICK = 0.1
const RULER_HEIGHT = 32
const PIANO_KEY_WIDTHS = [64, 40] // the second one on a phone
const BLACK_KEYS = [1, 3, 6, 8, 10]
const MAX_BPM = 320
const MAX_PITCH_BEND = 0x4000
const GRAPH_MARGIN = 2

const CONTROL_KINDS: Record<string, string> = {
  "Pitch Bend": "pitchBend",
  Volume: "controller 7",
  Panpot: "controller 10",
  Expression: "controller 11",
  "Hold Pedal": "controller 64",
  Modulation: "controller 1",
}

const findRulerAndSurface = ({ canvases }: ScreenLayout) => {
  for (const ruler of canvases.filter((c) => c.height === RULER_HEIGHT)) {
    const surface = canvases.find(
      (c) => c !== ruler && c.x === ruler.x && c.y === ruler.y + ruler.height,
    )
    if (surface !== undefined) {
      return { ruler, surface }
    }
  }
  return null
}

const getSurface = (layout: ScreenLayout) =>
  findRulerAndSurface(layout)?.surface ?? null

const getPianoKeys = ({ canvases }: ScreenLayout) =>
  canvases.find((c) => PIANO_KEY_WIDTHS.includes(c.width) && c.height > 128)

// the velocity lane or the graph of a controller, below the piano roll
const getControlSurface = ({ canvases }: ScreenLayout, surface: Rect) =>
  canvases.find(
    (c) =>
      c.x === surface.x && c.y >= surface.y + surface.height && c.width > 0,
  )

const getTrackHeaders = (layout: ScreenLayout, surface: Rect) =>
  layout.selectables
    .filter((r) => r.x + r.width <= surface.x && r.y >= surface.y - 1)
    .sort((a, b) => a.y - b.y)

const detectScreen = (layout: ScreenLayout): ScreenName | null => {
  const surface = getSurface(layout)
  if (surface === null) {
    return null
  }
  if (getPianoKeys(layout) !== undefined) {
    return "pianoRoll"
  }
  return getTrackHeaders(layout, surface).length > 0 ? "arrange" : "tempo"
}

const barToTick = (bar: number, song: SongState): number => {
  let start = { bar: 1, tick: 0, ticksPerBar: TIMEBASE * 4 }
  for (const { tick, beats } of song.timeSignatures) {
    const [numerator, denominator] = beats.split("/").map(Number)
    const barsBefore = Math.ceil((tick - start.tick) / start.ticksPerBar)
    if (start.bar + barsBefore > bar) {
      break
    }
    start = {
      bar: start.bar + barsBefore,
      tick,
      ticksPerBar: (TIMEBASE * 4 * numerator) / denominator,
    }
  }
  return start.tick + (bar - start.bar) * start.ticksPerBar
}

// The scale comes from the numbers on the ruler, so it follows the zoom.
const readScale = ({ ruler }: ScreenLayout, song: SongState) => {
  if (ruler === null) {
    return { scroll: 0, pixelsPerTick: DEFAULT_PIXELS_PER_TICK }
  }
  const last = ruler.bars.findLast(({ bar }) => bar > 1)
  if (last === undefined) {
    throw new Error("zoomed in too far: the ruler has to show a second bar")
  }
  const tick = barToTick(last.bar, song)
  // positions on the ruler are whole pixels
  const isDefault = Math.abs(last.x - tick * DEFAULT_PIXELS_PER_TICK) <= 0.5
  return {
    scroll: ruler.scroll,
    pixelsPerTick: isDefault ? DEFAULT_PIXELS_PER_TICK : last.x / tick,
  }
}

const requireSurface = (layout: ScreenLayout) => {
  const found = findRulerAndSurface(layout)
  if (found === null) {
    throw new Error("the app shows none of its screens")
  }
  return found
}

const SCREENS: Partial<Record<string, ScreenName>> = {
  pianoRoll: "pianoRoll",
  pianoKeys: "pianoRoll",
  control: "pianoRoll",
  velocity: "pianoRoll",
  arrange: "arrange",
  tempo: "tempo",
}

// Graphs round down to a value, so the pixel is searched that gives the exact
// one. Not every value has a pixel of its own.
const findPixel = (
  value: number,
  estimate: number,
  valueAt: (y: number) => number,
) =>
  [0, -1, 1, -2, 2]
    .map((offset) => Math.round(estimate) + offset)
    .find((y) => valueAt(y) === value) ?? Math.round(estimate)

const locate = (
  step: PointerStep,
  layout: ScreenLayout,
  song: SongState,
  trackNames: readonly string[],
): Location => {
  const screen = detectScreen(layout)
  const { ruler, surface } = requireSurface(layout)
  const expected = SCREENS[step.on.split(".")[0]]
  if (expected !== undefined && screen !== expected) {
    throw new Error(`"${step.on}" is not on the current screen (${screen})`)
  }
  const { scroll, pixelsPerTick } = readScale(layout, song)
  const tickToX = (tick: number) => surface.x + tick * pixelsPerTick - scroll

  const requirePianoKeys = () => {
    const keys = getPianoKeys(layout)
    if (keys === undefined) {
      throw new Error("the piano keys are not on the screen")
    }
    return keys
  }

  const pitchToY = (pitch: number) => {
    const keys = requirePianoKeys()
    return keys.y + (127 - pitch + 0.5) * (keys.height / 128)
  }

  const trackToY = (name: string) => {
    const index = findTrackIndex(name, trackNames)
    const header = getTrackHeaders(layout, surface)[index]
    if (header === undefined) {
      throw new Error(`no track "${name}" in the arrange view`)
    }
    return header.y + header.height / 2
  }

  const bpmToY = (bpm: number) =>
    surface.y + (1 - bpm / MAX_BPM) * surface.height

  const requireControls = () => {
    const controls = getControlSurface(layout, surface)
    if (controls === undefined) {
      throw new Error("the control pane is not on the screen")
    }
    return controls
  }

  const requireTab = (isVelocity: boolean) => {
    if ((layout.controlTab === "Velocity") !== isVelocity) {
      throw new Error(
        `"${step.on}" is not there: the control pane shows "${layout.controlTab}"`,
      )
    }
  }

  const velocityToY = (value: number) => {
    requireTab(true)
    const { y: top, height } = requireControls()
    return findPixel(value, top + (1 - value / 127) * height, (y) =>
      Math.max(1, Math.round((1 - (y - top) / height) * 127)),
    )
  }

  const controlToY = (value: number) => {
    requireTab(false)
    const { y: top, height } = requireControls()
    const max = layout.controlTab === "Pitch Bend" ? MAX_PITCH_BEND : 127
    const drawn = height - GRAPH_MARGIN * 2
    return findPixel(
      value,
      top + GRAPH_MARGIN + (1 - value / max) * drawn,
      (y) => Math.floor((1 - (y - top - GRAPH_MARGIN) / drawn) * max),
    )
  }

  const editedTrack = () => {
    const shown = layout.editedTrackName
    const track =
      song.tracks[shown === null ? -1 : findTrackByShownName(song, shown)]
    if (track === undefined) {
      throw new Error(`no track is called "${shown}"`)
    }
    return track
  }

  const locateNote = (at: {
    tick: number
    pitch: number
    part: "left" | "center" | "right"
  }) => {
    const note = editedTrack().notes.find(
      (n) => n.tick === at.tick && n.pitch === at.pitch,
    )
    if (note === undefined) {
      throw new Error(`no note at tick ${at.tick}, pitch ${at.pitch}`)
    }
    const left = tickToX(note.tick)
    const right = tickToX(note.tick + note.duration)
    const inset = Math.min((right - left) / 6, 3)
    const x = {
      left: left + inset,
      center: (left + right) / 2,
      right: right - inset,
    }[at.part]
    // the tick that lands on the destination of a drag
    const handleTick =
      at.part === "right" ? note.tick + note.duration : note.tick
    return { x, y: pitchToY(note.pitch), handleTick }
  }

  const locateTempo = (at: { tick: number }) => {
    const item = song.tempo.find((t) => t.tick === at.tick)
    if (item === undefined) {
      throw new Error(`no tempo change at tick ${at.tick}`)
    }
    return { x: tickToX(item.tick), y: bpmToY(item.bpm) }
  }

  const locateControl = (at: { tick: number }) => {
    requireTab(false)
    const kind = CONTROL_KINDS[layout.controlTab]
    if (kind === undefined) {
      throw new Error(`cannot find points of "${layout.controlTab}"`)
    }
    const item = editedTrack().controls.find(
      (c) => c.tick === at.tick && c.kind === kind,
    )
    if (item === undefined) {
      throw new Error(`no ${kind} at tick ${at.tick}`)
    }
    // pitch bends are stored as 14 bits, the graph is one step higher
    return { x: tickToX(item.tick), y: controlToY(item.value) }
  }

  const locateInstrument = ({ tick }: { tick: number }) => {
    const isThere = editedTrack().controls.some(
      (c) => c.tick === tick && c.kind === "programChange",
    )
    if (!isThere) {
      throw new Error(`no instrument change at tick ${tick}`)
    }
    return { x: tickToX(tick) + 6, y: surface.y + 14 }
  }

  const locateTimeSignature = ({ tick }: { tick: number }) => {
    if (!song.timeSignatures.some((t) => t.tick === tick)) {
      throw new Error(`no time signature at tick ${tick}`)
    }
    return { x: tickToX(tick) + 4, y: ruler.y + RULER_HEIGHT - 8 }
  }

  const ends = <A, B>(s: { at: A } | { from: B; to: B }): (A | B)[] =>
    "at" in s ? [s.at] : [s.from, s.to]

  const { path, bounds } = ((): { path: Point[]; bounds: Rect | null } => {
    switch (step.on) {
      case "pianoRoll":
        return {
          path: ends(step).map((p) => ({
            x: tickToX(p.tick),
            y: pitchToY(p.pitch),
          })),
          bounds: surface,
        }
      case "pianoRoll.note": {
        if (step.do === "click") {
          return { path: [locateNote(step.at)], bounds: surface }
        }
        const from = locateNote(step.from)
        const to = {
          x: from.x + (step.to.tick - from.handleTick) * pixelsPerTick,
          y: step.to.pitch === undefined ? from.y : pitchToY(step.to.pitch),
        }
        return { path: [from, to], bounds: surface }
      }
      case "pianoRoll.instrument": {
        if (step.do === "click") {
          return { path: [locateInstrument(step.at)], bounds: null }
        }
        const from = locateInstrument(step.from)
        const moved = (step.to.tick - step.from.tick) * pixelsPerTick
        return { path: [from, { x: from.x + moved, y: from.y }], bounds: null }
      }
      case "pianoKeys": {
        const keys = requirePianoKeys()
        return {
          path: ends(step).map(({ pitch }) => ({
            // the white keys are wider than the black ones
            x: keys.x + (BLACK_KEYS.includes(pitch % 12) ? 20 : 54),
            y: pitchToY(pitch),
          })),
          bounds: { ...surface, x: keys.x, width: keys.width },
        }
      }
      case "ruler":
        return {
          path: ends(step).map((p) => ({ x: tickToX(p.tick), y: ruler.y + 8 })),
          bounds: ruler,
        }
      case "ruler.timeSignature": {
        if (step.do === "click") {
          return { path: [locateTimeSignature(step.at)], bounds: ruler }
        }
        const from = locateTimeSignature(step.from)
        const moved = (step.to.tick - step.from.tick) * pixelsPerTick
        return { path: [from, { x: from.x + moved, y: from.y }], bounds: ruler }
      }
      case "velocity":
      case "velocity.note":
        return {
          path: ends(step).map((p) => ({
            // the bar of a note is a few pixels wide and starts at the note
            x: tickToX(p.tick) + (step.on === "velocity.note" ? 2 : 0),
            y: velocityToY(p.value),
          })),
          bounds: requireControls(),
        }
      case "control":
        return {
          path: ends(step).map((p) => ({
            x: tickToX(p.tick),
            y: controlToY(p.value),
          })),
          bounds: requireControls(),
        }
      case "control.point": {
        const bounds = requireControls()
        if (step.do === "click") {
          return { path: [locateControl(step.at)], bounds }
        }
        const from = locateControl(step.from)
        const to = {
          x: tickToX(step.to.tick),
          y: step.to.value === undefined ? from.y : controlToY(step.to.value),
        }
        return { path: [from, to], bounds }
      }
      case "arrange":
        return {
          path: ends(step).map((p) => ({
            x: tickToX(p.tick),
            y: trackToY(p.track),
          })),
          bounds: surface,
        }
      case "arrange.track":
        return {
          path: [{ x: surface.x - 40, y: trackToY(step.at.track) }],
          bounds: null,
        }
      case "tempo":
        return {
          path: ends(step).map((p) => ({
            x: tickToX(p.tick),
            y: bpmToY(p.bpm),
          })),
          bounds: surface,
        }
      case "tempo.point": {
        if (step.do === "click") {
          return { path: [locateTempo(step.at)], bounds: surface }
        }
        const from = locateTempo(step.from)
        const to = {
          x: tickToX(step.to.tick),
          y: step.to.bpm === undefined ? from.y : bpmToY(step.to.bpm),
        }
        return { path: [from, to], bounds: surface }
      }
    }
  })()

  // mouse events carry whole pixels
  return {
    path: path.map((p) => ({ x: Math.round(p.x), y: Math.round(p.y) })),
    surface: bounds,
  }
}

const round1 = (value: number) => Math.round(value * 10) / 10

const readView = (layout: ScreenLayout, song: SongState): View => {
  const { surface } = requireSurface(layout)
  const { scroll, pixelsPerTick } = readScale(layout, song)
  const view = {
    fromTick: Math.round(scroll / pixelsPerTick),
    toTick: Math.round((scroll + surface.width) / pixelsPerTick),
  }
  const keys = getPianoKeys(layout)
  if (keys === undefined) {
    return view
  }
  const yToPitch = (y: number) =>
    round1(127.5 - (y - keys.y) / (keys.height / 128))
  return {
    ...view,
    highestPitch: yToPitch(surface.y),
    lowestPitch: yToPitch(surface.y + surface.height),
  }
}

const readLoop = (layout: ScreenLayout, song: SongState) => {
  const { pixelsPerTick } = readScale(layout, song)
  const { begin = null, end = null } = layout.ruler?.loop ?? {}
  const toTick = (x: number | null) =>
    x === null ? null : Math.round(x / pixelsPerTick)
  return { begin: toTick(begin), end: toTick(end) }
}

export const webDriver: Driver = {
  getSurface,
  detectScreen,
  screenKey: { pianoRoll: "Mod+1", arrange: "Mod+2", tempo: "Mod+3" },
  toolKey: { pencil: "1", selection: "2" },
  locate,
  readView,
  readLoop,
}
