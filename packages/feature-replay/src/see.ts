import type { SongState } from "./song.ts"
import { isSeeStep, type SeeStep, type Step } from "./steps.ts"

// Tracks go by the name they had when the song was opened, because operations
// can rename them.
const getTrack = (
  state: SongState,
  trackNames: readonly string[],
  name: string,
) => {
  const track = state.tracks[trackNames.indexOf(name)]
  if (track === undefined) {
    const names = trackNames.map((n) => JSON.stringify(n)).join(", ")
    throw new Error(`no track named "${name}" (tracks: ${names})`)
  }
  return track
}

// Returns null when the song is as expected, otherwise a description.
export const checkSee = (
  step: SeeStep,
  state: SongState,
  trackNames: readonly string[],
): string | null => {
  const report = (actual: unknown) =>
    `expected ${step.see} ${JSON.stringify(step.is)}\n  actual ${JSON.stringify(actual)}`

  switch (step.see) {
    case "song.notes": {
      const { notes } = getTrack(state, trackNames, step.track)
      const isSame =
        notes.length === step.is.length &&
        step.is.every(
          (expected, i) =>
            expected.tick === notes[i].tick &&
            expected.pitch === notes[i].pitch &&
            expected.duration === notes[i].duration &&
            (expected.velocity === undefined ||
              expected.velocity === notes[i].velocity),
        )
      return isSame ? null : report(notes)
    }
    case "song.controls": {
      const { controls } = getTrack(state, trackNames, step.track)
      const isSame =
        controls.length === step.is.length &&
        step.is.every(
          (expected, i) =>
            expected.tick === controls[i].tick &&
            expected.kind === controls[i].kind &&
            expected.value === controls[i].value,
        )
      return isSame ? null : report(controls)
    }
    case "song.trackNames": {
      const names = state.tracks.map((t) => t.name)
      return names.join("\n") === step.is.join("\n") ? null : report(names)
    }
    case "song.tempo": {
      const tolerance = step.within?.bpm ?? 0
      const isSame =
        state.tempo.length === step.is.length &&
        step.is.every(
          (expected, i) =>
            expected.tick === state.tempo[i].tick &&
            Math.abs(expected.bpm - state.tempo[i].bpm) <= tolerance,
        )
      return isSame ? null : report(state.tempo)
    }
  }
}

// One pixel of the tempo graph is about half a BPM.
const GRAPH_TOLERANCE = 0.6

const isDrawnOnTempoGraph = (step: Step) =>
  !isSeeStep(step) &&
  (step.do === "click" || step.do === "drag") &&
  (step.on === "tempo" || step.on === "tempo.point")

// The step that expects the song to be as it is after `steps`.
export const observe = (
  see: SeeStep["see"],
  track: string | undefined,
  steps: readonly Step[],
  state: SongState,
  trackNames: readonly string[],
): SeeStep => {
  if (see === "song.tempo") {
    return steps.some(isDrawnOnTempoGraph)
      ? { see, is: state.tempo, within: { bpm: GRAPH_TOLERANCE } }
      : { see, is: state.tempo }
  }
  if (see === "song.trackNames") {
    return { see, is: state.tracks.map((t) => t.name) }
  }
  if (track === undefined) {
    throw new Error(`${see} needs --track <name>`)
  }
  return see === "song.notes"
    ? {
        see,
        track,
        is: getTrack(state, trackNames, track).notes.map(
          ({ tick, pitch, duration }) => ({
            tick,
            pitch,
            duration,
          }),
        ),
      }
    : { see, track, is: getTrack(state, trackNames, track).controls }
}
