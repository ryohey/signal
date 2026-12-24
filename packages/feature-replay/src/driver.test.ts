import { describe, expect, it } from "vitest"
import { type ScreenLayout, webDriver } from "./driver"
import type { SongState } from "./song"
import { type PointerStep, parseStep } from "./steps"

// three bars at the default zoom, not scrolled
const shown: Pick<ScreenLayout, "ruler" | "controlTab" | "editedTrackName"> = {
  ruler: {
    bars: [1, 2, 3].map((bar) => ({ bar, x: (bar - 1) * 192 })),
    loop: { begin: null, end: null },
    scroll: 0,
  },
  controlTab: "Velocity",
  editedTrackName: "piano",
}
const ruler = { x: 345, y: 96, width: 999, height: 32 }
const pianoRoll: ScreenLayout = {
  ...shown,
  canvases: [
    { x: 345, y: 128, width: 999, height: 362 },
    { x: 281, y: -784, width: 64, height: 2048 },
    ruler,
  ],
  selectables: [{ x: 8, y: 104, width: 264, height: 69 }],
}
const arrange: ScreenLayout = {
  ...shown,
  canvases: [
    { x: 129, y: 96, width: 1151, height: 32 },
    { x: 129, y: 128, width: 1151, height: 192 },
  ],
  selectables: [128, 192, 256].map((y) => ({
    x: 0,
    y,
    width: 128,
    height: 64,
  })),
}
const tempo: ScreenLayout = {
  ...shown,
  canvases: [
    { x: 64, y: 96, width: 1280, height: 32 },
    { x: 64, y: 128, width: 1280, height: 640 },
  ],
  selectables: [],
}

const note = { tick: 960, pitch: 60, duration: 480, velocity: 100 }
const song: SongState = {
  tempo: [{ tick: 1920, bpm: 160 }],
  timeSignatures: [{ tick: 0, beats: "4/4" }],
  tracks: [
    { name: "", channel: null, color: null, notes: [], controls: [] },
    { name: "piano", channel: 1, color: null, notes: [note], controls: [] },
    { name: "bass", channel: 2, color: null, notes: [], controls: [] },
  ],
}

const locate = (step: object, layout: ScreenLayout) =>
  webDriver.locate(
    parseStep(JSON.stringify(step)) as PointerStep,
    layout,
    song,
    ["", "piano", "bass"],
  ).path

describe("webDriver", () => {
  it("tells the screens apart", () => {
    expect(webDriver.detectScreen(pianoRoll)).toBe("pianoRoll")
    expect(webDriver.detectScreen(arrange)).toBe("arrange")
    expect(webDriver.detectScreen(tempo)).toBe("tempo")
    expect(
      webDriver.detectScreen({ ...shown, canvases: [], selectables: [] }),
    ).toBeNull()
  })

  it("moves the grabbed part of a note to the destination", () => {
    const [from, to] = locate(
      {
        do: "drag",
        on: "pianoRoll.note",
        from: { tick: 960, pitch: 60 },
        to: { tick: 1440, pitch: 62 },
      },
      pianoRoll,
    )

    expect(from).toStrictEqual({ x: 345 + 120, y: 296 })
    expect(to).toStrictEqual({ x: from.x + 48, y: from.y - 32 })
  })

  it("measures the right part from the end of the note", () => {
    const [from, to] = locate(
      {
        do: "drag",
        on: "pianoRoll.note",
        from: { tick: 960, pitch: 60, part: "right" },
        to: { tick: 1680 },
      },
      pianoRoll,
    )

    expect(to).toStrictEqual({ x: from.x + 24, y: from.y })
  })

  it("finds tracks by name", () => {
    const step = { do: "click", on: "arrange", at: { tick: 0, track: "bass" } }

    expect(locate(step, arrange)).toStrictEqual([{ x: 129, y: 288 }])
  })

  it("finds a tempo change by its tick", () => {
    const step = { do: "click", on: "tempo.point", at: { tick: 1920 } }

    expect(locate(step, tempo)).toStrictEqual([{ x: 256, y: 448 }])
  })

  it("refuses what is not there instead of clicking next to it", () => {
    const click = (on: string, at: object) => () =>
      locate({ do: "click", on, at }, pianoRoll)

    expect(click("pianoRoll.note", { tick: 0, pitch: 60 })).toThrow("no note")
    expect(click("arrange", { tick: 0, track: "bass" })).toThrow(
      "not on the current screen",
    )
  })
})
