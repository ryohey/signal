import type { AnyEvent } from "midifile-ts"
import { describe, expect, it } from "vitest"
import {
  collectAllEvents,
  emptySong,
  getStatusEvents,
  type NoteEvent,
  type Patch,
  type Song,
} from "../entities"
import {
  noteOffMidiEvent,
  noteOnMidiEvent,
  programChangeMidiEvent,
} from "./MidiEvent"
import { songFromMidi, songToMidi, songToMidiEvents } from "./midiConversion"
import { writeMidiFile } from "./midiFile"

const hash = (digit: string) => digit.repeat(64)

const harp: Patch = {
  programNumber: 46,
  bankMSB: 0,
  bankLSB: 0,
  sf1: {
    sha256: hash("a"),
    registry: { font: "fluidr3", instrument: "harp" },
    title: "ハープ",
    font: "Fluid R3",
  },
}
const piano: Patch = { programNumber: 0, bankMSB: 0, bankLSB: 0 }

const text = (deltaTime: number, digit: string, channel: number) =>
  ({
    deltaTime,
    type: "meta",
    subtype: "text",
    text: `sf1:a/b@sha256:${hash(digit)} channel=${channel}`,
  }) as AnyEvent

const note = (channel: number) => [
  noteOnMidiEvent(0, channel, 60, 100),
  noteOffMidiEvent(480, channel, 60, 0),
]

const addNote = (song: Song, tick: number) =>
  song.tracks[1].addEvent<NoteEvent>({
    type: "channel",
    subtype: "note",
    noteNumber: 60,
    velocity: 100,
    tick,
    duration: 240,
  })

// Types of the events that matter for the instrument, in the order they play
const played = (events: readonly object[]) =>
  events.flatMap((e) => {
    if ("type" in e && e.type === "sf1Instrument") {
      return ["sf1"]
    }
    return "subtype" in e &&
      (e.subtype === "noteOn" || e.subtype === "programChange")
      ? [e.subtype]
      : []
  })

const sf1Hashes = (song: Song) =>
  song.tracks.map((t) => t.sf1References.map((r) => r.sha256[0]))

describe("sf1 references", () => {
  it("saves an instrument for the channel of the track", () => {
    const song = emptySong()
    song.tracks[1].setPatchAt(0, harp)
    song.tracks[1].channel = 4

    const texts = songToMidiEvents(song)
      .flat()
      .flatMap((e) =>
        e.type === "meta" && e.subtype === "text" ? [e.text] : [],
      )
    expect(texts).toEqual([
      `sf1:fluidr3/harp@sha256:${hash("a")}?title=%E3%83%8F%E3%83%BC%E3%83%97&font=Fluid%20R3 channel=5`,
    ])
    expect(songFromMidi(songToMidi(song)).tracks[1].getPatch(0)).toEqual(harp)
  })

  it("plays after the program change and before the notes", () => {
    const song = emptySong()
    addNote(song, 0)
    song.tracks[1].setPatchAt(0, harp)
    const expected = ["programChange", "sf1", "noteOn"]
    expect(played(collectAllEvents(song.tracks))).toEqual(expected)

    const events = songToMidiEvents(song)[1]
    const index = (subtype: string) =>
      events.findIndex((e) => "subtype" in e && e.subtype === subtype)
    expect(index("programChange")).toBeLessThan(index("text"))
    expect(index("text")).toBeLessThan(index("noteOn"))
  })

  it("lasts until the next program change", () => {
    const [, track] = emptySong().tracks
    track.setPatchAt(0, harp)
    track.insertPatchAt(480, piano)
    expect(track.getPatch(479)).toEqual(harp)
    expect(track.getPatch(480)).toEqual(piano)

    const hasSF1 = (tick: number) =>
      getStatusEvents(tick)(track.events).some(
        (e) => "subtype" in e && e.subtype === "text",
      )
    expect(hasSF1(479)).toBe(true)
    expect(hasSF1(480)).toBe(false)
  })

  it("goes away with another instrument", () => {
    const [, track] = emptySong().tracks
    track.setPatchAt(0, harp)
    track.setPatchAt(100, piano)
    expect(track.getPatch(100)).toEqual(piano)
    expect(track.sf1References).toEqual([])
  })

  it("moves and is removed together with its program change", () => {
    const [, track] = emptySong().tracks
    const { id } = track.insertPatchAt(480, harp)
    track.moveProgramChange(id, track.getPatchPartIds(id), 480, 960)
    expect(track.getPatch(480).sf1).toBeUndefined()
    expect(track.getPatch(960)).toEqual(harp)
    track.removeProgramChange(id)
    expect(track.sf1References).toEqual([])
  })

  it("stays in effect when its measure is deleted", () => {
    const [, track] = emptySong().tracks
    track.insertPatchAt(480, harp)
    track.deleteTime([240, 960])
    expect(track.getPatch(240)).toEqual(harp)
  })

  it("belongs to the track of its channel in a file with one track", () => {
    const file = writeMidiFile(
      [[text(0, "a", 2), text(0, "b", 1), ...note(0), ...note(1)]],
      480,
    )
    // As format 1, the track only keeps its first channel
    expect(sf1Hashes(songFromMidi(file))).toEqual([[], ["b"]])
    const formatOffset = 9
    file[formatOffset] = 0
    expect(sf1Hashes(songFromMidi(file))).toEqual([[], ["b"], ["a"]])
  })

  it("belongs to the track of its channel in other files", () => {
    const song = songFromMidi(
      writeMidiFile(
        [
          [text(0, "a", 2), text(480, "b", 2), text(0, "c", 3)],
          // The only channel counts, even if the text says another one
          [programChangeMidiEvent(0, 0, 1), text(0, "d", 9), ...note(0)],
          [programChangeMidiEvent(0, 1, 1), ...note(1)],
        ],
        480,
      ),
    )
    expect(sf1Hashes(song)).toEqual([["c"], ["d"], ["a", "b"]])
    expect(song.tracks[2].getPatch(479).sf1?.sha256).toBe(hash("a"))
    expect(song.tracks[2].getPatch(480).sf1?.sha256).toBe(hash("b"))
    // Without a channel, there is nothing to play it on
    expect(played(song.tracks[0].events)).toEqual([])
  })
})
