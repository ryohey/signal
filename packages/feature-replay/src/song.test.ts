import { describe, expect, it } from "vitest"
import {
  diffSongStates,
  midiToSongState,
  songFileSchema,
  songFileToMidi,
} from "./song"

const file = songFileSchema.parse({
  tempo: [{ tick: 0, bpm: 120 }],
  tracks: [
    {
      name: "piano",
      channel: 0,
      notes: [
        { tick: 0, pitch: 60, duration: 480 },
        { tick: 480, pitch: 60, duration: 240, velocity: 80 },
      ],
      controls: [{ tick: 240, controller: 11, value: 90 }],
    },
  ],
})

describe("song", () => {
  it("survives the way through MIDI", () => {
    const state = midiToSongState(songFileToMidi(file))

    expect(state.tempo).toStrictEqual([{ tick: 0, bpm: 120 }])
    expect(state.tracks[1]).toStrictEqual({
      name: "piano",
      channel: 1,
      color: null,
      notes: [
        { tick: 0, pitch: 60, duration: 480, velocity: 100 },
        { tick: 480, pitch: 60, duration: 240, velocity: 80 },
      ],
      controls: [
        { tick: 0, kind: "programChange", value: 0 },
        { tick: 240, kind: "controller 11", value: 90 },
      ],
    })
  })

  it("lists what was removed and added", () => {
    const before = midiToSongState(songFileToMidi(file))
    const after = structuredClone(before)
    after.tempo[0].bpm = 90

    expect(diffSongStates(before, before)).toStrictEqual([])
    expect(diffSongStates(before, after)).toStrictEqual([
      '- tempo {"tick":0,"bpm":120}',
      '+ tempo {"tick":0,"bpm":90}',
    ])
  })
})
