import type { SongState } from "./song.ts"
import { isSeeStep, type SeeKind, type SeeStep, type Step } from "./steps.ts"
import { findTrackIndex } from "./tracks.ts"

const getTrack = (
  state: SongState,
  trackNames: readonly string[],
  name: string,
) => {
  const track = state.tracks[findTrackIndex(name, trackNames)]
  if (track === undefined) {
    throw new Error(`there is no track "${name}"`)
  }
  return track
}

type SongSeeStep = Extract<SeeStep, { see: `song.${string}` }>
export type SongSeeKind = SongSeeStep["see"]

export const isSongKind = (see: SeeKind): see is SongSeeKind =>
  see.startsWith("song.")

export const readSong = (
  step: { see: SongSeeKind; track?: string },
  state: SongState,
  trackNames: readonly string[],
): unknown => {
  switch (step.see) {
    case "song.notes":
    case "song.controls": {
      if (step.track === undefined) {
        throw new Error(`${step.see} needs --track <name>`)
      }
      const track = getTrack(state, trackNames, step.track)
      return step.see === "song.notes" ? track.notes : track.controls
    }
    case "song.trackNames":
      return state.tracks.map((t) => t.name)
    case "song.tracks":
      return state.tracks.map(({ name, channel, color }) => ({
        name,
        channel,
        color,
      }))
    case "song.tempo":
      return state.tempo
    case "song.timeSignatures":
      return state.timeSignatures
  }
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value)

// Computers do not blend colors in exactly the same way.
const COLOR_TOLERANCE = 6

const isColor = (value: unknown): value is string =>
  typeof value === "string" && /^#[0-9a-f]{6}$/.test(value)

const toChannels = (color: string) =>
  [1, 3, 5].map((i) => Number.parseInt(color.slice(i, i + 2), 16))

// Lists have to be the same from end to end. What an entry of the log leaves
// out, such as the velocity of a note, is not compared.
const matches = (
  expected: unknown,
  actual: unknown,
  within: Record<string, number>,
  key = "",
): boolean => {
  if (Array.isArray(expected)) {
    return (
      Array.isArray(actual) &&
      expected.length === actual.length &&
      expected.every((e, i) => matches(e, actual[i], within, key))
    )
  }
  if (isRecord(expected)) {
    return (
      isRecord(actual) &&
      Object.entries(expected).every(
        ([k, e]) => e === undefined || matches(e, actual[k], within, k),
      )
    )
  }
  if (typeof expected === "number" && typeof actual === "number") {
    return Math.abs(expected - actual) <= (within[key] ?? 0)
  }
  if (isColor(expected) && isColor(actual)) {
    return toChannels(expected).every(
      (c, i) => Math.abs(c - toChannels(actual)[i]) <= COLOR_TOLERANCE,
    )
  }
  return expected === actual
}

// Returns null when everything is as expected, otherwise a description.
export const checkSee = (step: SeeStep, actual: unknown): string | null => {
  const within = "within" in step ? step.within : undefined
  return matches(step.is, actual, within ?? {})
    ? null
    : `expected ${step.see} ${JSON.stringify(step.is)}\n  actual ${JSON.stringify(actual)}`
}

const wasDrawnOn = (places: readonly string[], steps: readonly Step[]) =>
  steps.some(
    (step) =>
      !isSeeStep(step) &&
      (step.do === "click" || step.do === "drag") &&
      places.includes(step.on),
  )

// How much a value may differ because it was drawn in a graph. One pixel of
// the tempo graph is about half a BPM, one of the control pane is about one
// step of a controller and 80 of the pitch bend.
const toleranceFor = (
  see: SeeKind,
  steps: readonly Step[],
): Record<string, number> | undefined => {
  switch (see) {
    case "song.tempo":
      return wasDrawnOn(["tempo", "tempo.point"], steps)
        ? { bpm: 0.6 }
        : undefined
    case "view":
      return { fromTick: 20, toTick: 20, highestPitch: 0.2, lowestPitch: 0.2 }
    case "loop":
      return { begin: 5, end: 5 }
    case "exportedSound":
      return { seconds: 0.1, level: 1 }
    case "played.notes":
      return { at: 0.02, seconds: 0.02 }
    default:
      return undefined
  }
}

const withoutVelocity = (notes: unknown) =>
  (notes as { velocity: number }[]).map(({ velocity: _, ...note }) => note)

// The step that expects everything to be as it is after `steps`.
export const observe = (
  target: Omit<SeeStep, "is" | "within">,
  actual: unknown,
  steps: readonly Step[],
  { velocity }: { velocity: boolean },
): SeeStep => {
  const { see } = target
  const hasVelocity = see === "song.notes" || see === "played.notes"
  const within = toleranceFor(see, steps)
  return {
    ...target,
    is: hasVelocity && !velocity ? withoutVelocity(actual) : actual,
    ...(within === undefined ? {} : { within }),
  } as SeeStep
}
