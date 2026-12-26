import { type AnyEvent, read, write } from "midifile-ts"
import { describe, expect, it } from "vitest"
import { emptySong } from "../entities"
import { songFromMidi, songToMidi } from "./midiConversion"

const marker = (deltaTime: number, text: string): AnyEvent => ({
  deltaTime,
  type: "meta",
  subtype: "marker",
  text,
})
const endOfTrack = (deltaTime = 0): AnyEvent => ({
  deltaTime,
  type: "meta",
  subtype: "endOfTrack",
})
const notes: AnyEvent[] = [
  {
    deltaTime: 0,
    type: "channel",
    subtype: "noteOn",
    channel: 0,
    noteNumber: 60,
    velocity: 100,
  },
  {
    deltaTime: 3840,
    type: "channel",
    subtype: "noteOff",
    channel: 0,
    noteNumber: 60,
    velocity: 0,
  },
  endOfTrack(),
]

const open = (...conductor: AnyEvent[]) =>
  songFromMidi(write([[...conductor, endOfTrack()], notes], 480))

const markersOf = (midi: Uint8Array) =>
  read(midi).tracks.map((events) => {
    let tick = 0
    return events.flatMap((e) => {
      tick += e.deltaTime
      return e.type === "meta" && e.subtype === "marker" ? [[tick, e.text]] : []
    })
  })

describe("loop markers", () => {
  it("writes the loop to the conductor track", () => {
    const song = emptySong()
    song.loop = { begin: 960, end: 2880 }
    expect(markersOf(songToMidi(song))).toEqual([
      [
        [960, "loopStart"],
        [2880, "loopEnd"],
      ],
      [],
    ])
  })

  it("reads back what it wrote, without adding markers each time", () => {
    const song = emptySong()
    song.loop = { begin: 960, end: 2880 }
    const saved = songToMidi(song)
    const loaded = songFromMidi(saved)
    expect(loaded.loop).toEqual(song.loop)
    expect(markersOf(songToMidi(loaded))).toEqual(markersOf(saved))
  })

  it("writes nothing without a loop, or for a single point", () => {
    const song = emptySong()
    expect(markersOf(songToMidi(song)).flat()).toEqual([])
    song.setLoopBegin(960)
    expect(markersOf(songToMidi(song)).flat()).toEqual([])
  })

  it("keeps other markers and the time of what follows a loop marker", () => {
    const song = open(
      marker(960, "loopStart"),
      marker(480, "Chorus"),
      marker(480, "loopEnd"),
    )
    expect(song.loop).toEqual({ begin: 960, end: 1920 })
    expect(song.tracks[0].events).toEqual([
      expect.objectContaining({ tick: 1440, text: "Chorus" }),
    ])
  })

  it("ignores case, and reads markers of any track", () => {
    const song = songFromMidi(
      write(
        [
          [marker(960, "LoopStart"), endOfTrack()],
          [marker(1920, "LOOPEND"), endOfTrack()],
          notes,
        ],
        480,
      ),
    )
    expect(song.loop).toEqual({ begin: 960, end: 1920 })
  })

  it("takes the end or the start of the song for a missing marker", () => {
    expect(open(marker(960, "loopStart")).loop).toEqual({
      begin: 960,
      end: 3840,
    })
    expect(open(marker(960, "loopEnd")).loop).toEqual({ begin: 0, end: 960 })
  })

  it("leaves markers that make no loop", () => {
    const song = open(marker(3840, "loopStart"))
    expect(song.loop).toBeNull()
    expect(markersOf(songToMidi(song))[0]).toEqual([[3840, "loopStart"]])
  })
})
