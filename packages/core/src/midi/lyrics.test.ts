import { type AnyEvent, write } from "midifile-ts"
import { describe, expect, it } from "vitest"
import { isLyricsEvent, isNoteEvent } from "../entities"
import { songFromMidi, songToMidi } from "./midiConversion"

const note = (
  channel: number,
  noteNumber: number,
  deltaTime = 0,
): AnyEvent[] => [
  {
    type: "channel",
    subtype: "noteOn",
    deltaTime,
    channel,
    noteNumber,
    velocity: 100,
  },
  {
    type: "channel",
    subtype: "noteOff",
    deltaTime: 100,
    channel,
    noteNumber,
    velocity: 0,
  },
]
const lyric = (text: string): AnyEvent => ({
  type: "meta",
  subtype: "lyrics",
  deltaTime: 0,
  text,
})
const endOfTrack: AnyEvent = {
  type: "meta",
  subtype: "endOfTrack",
  deltaTime: 0,
}

const linkedLyrics = (song: ReturnType<typeof songFromMidi>) =>
  song.tracks.map((track) =>
    track.events.filter(isNoteEvent).map((e) => track.getNoteLyric(e.id)?.text),
  )

describe("lyrics in MIDI files", () => {
  it("belong to the notes on the same tick, also after saving", () => {
    const song = songFromMidi(
      write(
        [
          [endOfTrack],
          [lyric("a"), ...note(0, 60), lyric("b"), ...note(0, 62), endOfTrack],
        ],
        480,
      ),
    )
    expect(linkedLyrics(song)).toEqual([[], ["a", "b"]])
    expect(linkedLyrics(songFromMidi(songToMidi(song)))).toEqual([
      [],
      ["a", "b"],
    ])
  })

  it("go to the channel they fit in a file with a single track", () => {
    const events = [
      // drums on every tick that has a lyric, and on others
      lyric("a"),
      ...note(9, 36),
      ...note(9, 36),
      lyric("b"),
      ...note(9, 36),
    ]
    const voice = [...note(3, 60), ...note(3, 62, 100)]
    const ticked = [events, voice].flatMap((track) => {
      let tick = 0
      return track.map((e) => {
        tick += e.deltaTime
        return { ...e, tick }
      })
    })
    let previous = 0
    const merged = ticked
      .sort((a, b) => a.tick - b.tick)
      .map(({ tick, ...e }) => {
        const deltaTime = tick - previous
        previous = tick
        return { ...e, deltaTime }
      })
    const data = write([[...merged, endOfTrack]], 480)
    data[9] = 0 // format 0

    const song = songFromMidi(data)

    const track = song.tracks.find((t) => t.channel === 3)
    expect(track?.events.filter(isLyricsEvent).map((e) => e.text)).toEqual([
      "a",
      "b",
    ])
    expect(linkedLyrics(song)[4]).toEqual(["a", "b"])
  })

  it("stay in the first track when no note fits", () => {
    const data = write([[...note(0, 60), lyric("end"), endOfTrack]], 480)
    data[9] = 0

    const song = songFromMidi(data)

    expect(song.tracks[0].events.filter(isLyricsEvent)).toMatchObject([
      { text: "end" },
    ])
  })
})
