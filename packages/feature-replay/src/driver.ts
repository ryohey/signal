import type { SongState } from "./song.ts"
import type { PointerStep } from "./steps.ts"

// A driver knows where things are on the screen of one generation of the app.
// It only converts: no retries, no fixing of positions. When a log stops
// working on a new version, the driver is the place to change, not the log.

export type Rect = { x: number; y: number; width: number; height: number }
export type Point = { x: number; y: number }
export type ScreenName = "pianoRoll" | "arrange" | "tempo"

export type ScreenLayout = {
  canvases: Rect[]
  selectables: Rect[] // elements that carry a data-selected attribute
}

export type Driver = {
  getSurface: (layout: ScreenLayout) => Rect | null
  detectScreen: (layout: ScreenLayout) => ScreenName | null
  screenKey: Record<ScreenName, string>
  toolKey: Record<"pencil" | "selection", string>
  tempoInputSelector: string
  // the path of the pointer: one point for a click, two for a drag
  // `trackNames` are the names at the time the song was opened
  locate: (
    step: PointerStep,
    layout: ScreenLayout,
    song: SongState,
    trackNames: readonly string[],
  ) => Point[]
}

const PIXELS_PER_TICK = 0.1
const RULER_HEIGHT = 32
const PIANO_KEY_WIDTH = 64
const MAX_BPM = 320
// The piano roll opens on the track after the conductor track. There is no
// step to select another track yet.
const EDITED_TRACK_INDEX = 1

const getSurface = ({ canvases }: ScreenLayout): Rect | null => {
  for (const ruler of canvases.filter((c) => c.height === RULER_HEIGHT)) {
    const surface = canvases.find(
      (c) => c !== ruler && c.x === ruler.x && c.y === ruler.y + ruler.height,
    )
    if (surface !== undefined) {
      return surface
    }
  }
  return null
}

const getPianoKeys = ({ canvases }: ScreenLayout) =>
  canvases.find((c) => c.width === PIANO_KEY_WIDTH && c.height > 128)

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

const screenOf = (on: PointerStep["on"]) => on.split(".")[0] as ScreenName

const locate = (
  step: PointerStep,
  layout: ScreenLayout,
  song: SongState,
  trackNames: readonly string[],
): Point[] => {
  const surface = getSurface(layout)
  const screen = detectScreen(layout)
  if (surface === null || screen !== screenOf(step.on)) {
    throw new Error(`"${step.on}" is not on the current screen (${screen})`)
  }

  const tickToX = (tick: number) => surface.x + tick * PIXELS_PER_TICK

  const pitchToY = (pitch: number) => {
    const keys = getPianoKeys(layout)
    if (keys === undefined) {
      throw new Error("the piano keys are not on the screen")
    }
    return keys.y + (127 - pitch + 0.5) * (keys.height / 128)
  }

  const trackToY = (name: string) => {
    const index = trackNames.indexOf(name)
    const header = getTrackHeaders(layout, surface)[index]
    if (header === undefined) {
      throw new Error(`no track named "${name}" in the arrange view`)
    }
    return header.y + header.height / 2
  }

  const bpmToY = (bpm: number) =>
    surface.y + (1 - bpm / MAX_BPM) * surface.height

  const locateNote = (at: {
    tick: number
    pitch: number
    part: "left" | "center" | "right"
  }) => {
    const note = song.tracks[EDITED_TRACK_INDEX]?.notes.find(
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

  const points = ((): Point[] => {
    switch (step.on) {
      case "pianoRoll":
        return (step.do === "click" ? [step.at] : [step.from, step.to]).map(
          (p) => ({ x: tickToX(p.tick), y: pitchToY(p.pitch) }),
        )
      case "pianoRoll.note": {
        if (step.do === "click") {
          return [locateNote(step.at)]
        }
        const from = locateNote(step.from)
        return [
          from,
          {
            x: from.x + (step.to.tick - from.handleTick) * PIXELS_PER_TICK,
            y: step.to.pitch === undefined ? from.y : pitchToY(step.to.pitch),
          },
        ]
      }
      case "arrange":
        return (step.do === "click" ? [step.at] : [step.from, step.to]).map(
          (p) => ({ x: tickToX(p.tick), y: trackToY(p.track) }),
        )
      case "tempo":
        return (step.do === "drag" ? [step.from, step.to] : [step.at]).map(
          (p) => ({ x: tickToX(p.tick), y: bpmToY(p.bpm) }),
        )
      case "tempo.point": {
        if (step.do !== "drag") {
          return [locateTempo(step.at)]
        }
        const from = locateTempo(step.from)
        return [
          from,
          {
            x: tickToX(step.to.tick),
            y: step.to.bpm === undefined ? from.y : bpmToY(step.to.bpm),
          },
        ]
      }
    }
  })()

  // mouse events carry whole pixels
  return points.map((p) => ({ x: Math.round(p.x), y: Math.round(p.y) }))
}

export const webDriver: Driver = {
  getSurface,
  detectScreen,
  screenKey: { pianoRoll: "Mod+1", arrange: "Mod+2", tempo: "Mod+3" },
  toolKey: { pencil: "1", selection: "2" },
  tempoInputSelector: "#tempo-input",
  locate,
}
