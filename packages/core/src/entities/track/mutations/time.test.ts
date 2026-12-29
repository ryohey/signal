import { describe, expect, it } from "vitest"
import {
  controllerMidiEvent,
  programChangeMidiEvent,
  setTempoMidiEvent,
} from "../../../midi/MidiEvent"
import { isNoteEvent } from "../../event/identify"
import type { NoteEvent, TrackEvent } from "../../event/TrackEvent"
import { Track } from "../Track"

const note = (tick: number, duration: number): Omit<NoteEvent, "id"> => ({
  type: "channel",
  subtype: "note",
  noteNumber: 60,
  velocity: 100,
  tick,
  duration,
})

const trackOf = (...events: object[]) => {
  const track = new Track()
  track.channel = 0
  track.addEvents(events as Omit<TrackEvent, "id">[])
  return track
}

const notesOf = (track: Track) =>
  track.events.filter(isNoteEvent).map((e) => [e.tick, e.duration])

const othersOf = (track: Track) =>
  track.events
    .filter((e) => !isNoteEvent(e))
    .map((e) => [
      e.tick,
      "controllerType" in e
        ? e.controllerType
        : (e as { subtype: string }).subtype,
      "value" in e ? e.value : null,
    ])

describe("insertTime", () => {
  it("moves what starts at the tick or later", () => {
    const track = trackOf(note(0, 200), note(100, 50), note(300, 50), {
      ...controllerMidiEvent(0, 0, 7, 90),
      tick: 100,
    })
    track.insertTime(100, 40)
    expect(notesOf(track)).toEqual([
      [0, 200],
      [140, 50],
      [340, 50],
    ])
    expect(othersOf(track)).toEqual([[140, 7, 90]])
  })

  it("leaves the settings at the start of the song", () => {
    const track = trackOf(
      note(0, 50),
      { ...programChangeMidiEvent(0, 0, 5), tick: 0 },
      { ...controllerMidiEvent(0, 0, 7, 90), tick: 0 },
      { ...controllerMidiEvent(0, 0, 7, 80), tick: 10 },
    )
    track.insertTime(0, 40)
    expect(notesOf(track)).toEqual([[40, 50]])
    expect(othersOf(track)).toEqual([
      [0, "programChange", 5],
      [0, 7, 90],
      [50, 7, 80],
    ])
  })
})

describe("deleteTime", () => {
  it("removes notes in the range and moves later ones", () => {
    const track = trackOf(note(0, 50), note(100, 50), note(200, 50))
    track.deleteTime([100, 200])
    expect(notesOf(track)).toEqual([
      [0, 50],
      [100, 50],
    ])
  })

  it("shortens notes that reach into the range", () => {
    const track = trackOf(note(0, 150), note(20, 300))
    track.deleteTime([100, 200])
    expect(notesOf(track)).toEqual([
      [0, 100],
      [20, 200],
    ])
  })

  it("keeps the settings that are in effect after the range", () => {
    const track = trackOf(
      { ...programChangeMidiEvent(0, 0, 5), tick: 110 },
      { ...programChangeMidiEvent(0, 0, 6), tick: 120 },
      { ...controllerMidiEvent(0, 0, 7, 90), tick: 110 },
      { ...controllerMidiEvent(0, 0, 7, 80), tick: 130 },
      { ...controllerMidiEvent(0, 0, 10, 20), tick: 130 },
      { ...controllerMidiEvent(0, 0, 10, 30), tick: 200 },
    )
    track.deleteTime([100, 200])
    expect(othersOf(track)).toEqual([
      [100, "programChange", 6],
      [100, 7, 80],
      [100, 10, 30],
    ])
  })

  it("keeps the order of registered parameters", () => {
    const track = trackOf(
      { ...controllerMidiEvent(0, 0, 101, 0), tick: 110 },
      { ...controllerMidiEvent(0, 0, 100, 0), tick: 110 },
      { ...controllerMidiEvent(0, 0, 6, 12), tick: 110 },
    )
    track.deleteTime([100, 200])
    expect(othersOf(track).slice(0, 3)).toEqual([
      [100, 101, 0],
      [100, 100, 0],
      [100, 6, 12],
    ])
  })

  it("lets the tempo at the end of the range win", () => {
    const track = trackOf(
      { ...setTempoMidiEvent(0, 500000), tick: 0 },
      { ...setTempoMidiEvent(0, 400000), tick: 150 },
      { ...setTempoMidiEvent(0, 300000), tick: 200 },
    )
    track.deleteTime([100, 200])
    expect(
      track.events.map((e) => [
        e.tick,
        (e as { microsecondsPerBeat?: number }).microsecondsPerBeat,
      ]),
    ).toEqual([
      [0, 500000],
      [100, 300000],
    ])
  })
})

describe("deleteTimeWithAllEvents", () => {
  it("removes notes in the range and leaves those that reach into it", () => {
    const track = trackOf(
      note(0, 150),
      note(20, 300),
      note(100, 50),
      note(199, 50),
      note(200, 50),
    )
    track.deleteTimeWithAllEvents([100, 200])
    expect(notesOf(track)).toEqual([
      [0, 150],
      [20, 300],
      [100, 50],
    ])
  })

  it("removes the settings in the range too", () => {
    const track = trackOf(
      { ...programChangeMidiEvent(0, 0, 5), tick: 0 },
      { ...programChangeMidiEvent(0, 0, 6), tick: 100 },
      { ...controllerMidiEvent(0, 0, 7, 90), tick: 110 },
      { ...setTempoMidiEvent(0, 400000), tick: 150 },
      { ...controllerMidiEvent(0, 0, 10, 30), tick: 200 },
    )
    track.deleteTimeWithAllEvents([100, 200])
    expect(othersOf(track)).toEqual([
      [0, "programChange", 5],
      [100, 10, 30],
    ])
  })

  it("keeps the settings in effect when the song loses its start", () => {
    const track = trackOf(
      note(0, 50),
      note(100, 50),
      { ...programChangeMidiEvent(0, 0, 5), tick: 0 },
      { ...controllerMidiEvent(0, 0, 7, 90), tick: 0 },
      { ...controllerMidiEvent(0, 0, 7, 80), tick: 50 },
      { ...setTempoMidiEvent(0, 400000), tick: 0 },
    )
    track.deleteTimeWithAllEvents([0, 100])
    expect(notesOf(track)).toEqual([[0, 50]])
    expect(othersOf(track)).toEqual(
      expect.arrayContaining([
        [0, "programChange", 5],
        [0, 7, 80],
        [0, "setTempo", null],
      ]),
    )
    expect(othersOf(track)).toHaveLength(3)
  })

  it("keeps the name and the color of the track", () => {
    const track = trackOf(note(0, 50), note(100, 50))
    const color = { red: 1, green: 2, blue: 3, alpha: 255 }
    track.setName("piano")
    track.setColor(color)
    for (const e of track.events.filter((e) => !isNoteEvent(e))) {
      track.updateEvent(e.id, { tick: 110 })
    }
    track.deleteTimeWithAllEvents([100, 200])
    expect(notesOf(track)).toEqual([[0, 50]])
    expect(track.name).toBe("piano")
    expect(track.color).toMatchObject(color)
  })
})
