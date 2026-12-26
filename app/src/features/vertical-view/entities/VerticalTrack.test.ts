import { emptySong, type NoteEvent } from "@signal-app/core"
import { describe, expect, it } from "vitest"
import { getVerticalTracks } from "./VerticalTrack"

const note = (tick: number, noteNumber: number): Omit<NoteEvent, "id"> => ({
  type: "channel",
  subtype: "note",
  tick,
  duration: 240,
  noteNumber,
  velocity: 100,
})

describe("getVerticalTracks", () => {
  it("returns the notes in the order they are played", () => {
    const song = emptySong()
    song.tracks[1].addEvents([note(480, 64), note(0, 60)])

    expect(getVerticalTracks(song).map((track) => track.notes)).toEqual([
      [
        { tick: 0, duration: 240, noteNumber: 60 },
        { tick: 480, duration: 240, noteNumber: 64 },
      ],
    ])
  })

  it("leaves out rhythm tracks", () => {
    const song = emptySong()
    song.addNewTrack()
    song.tracks[1].channel = 9

    expect(getVerticalTracks(song).map((track) => track.id)).toEqual([
      song.tracks[2].id,
    ])
  })
})
