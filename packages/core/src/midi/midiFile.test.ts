import * as fs from "fs"
import { type AnyEvent, type LyricsEvent, read, write } from "midifile-ts"
import * as path from "path"
import { describe, expect, it } from "vitest"
import { emptySong, type TrackEventOf } from "../entities"
import { songFromMidi, songToMidi } from "./midiConversion"
import { readMidiFile, writeMidiFile } from "./midiFile"

const fromHex = (hex: string) =>
  hex
    .split(" ")
    .map((b) => String.fromCharCode(parseInt(b, 16)))
    .join("")

const textEvents = (texts: string[]): AnyEvent[] => [
  ...texts.map(
    (text): AnyEvent => ({ deltaTime: 0, type: "meta", subtype: "text", text }),
  ),
  { deltaTime: 0, type: "meta", subtype: "endOfTrack" },
]

const getTexts = (tracks: AnyEvent[][]) =>
  tracks.flat().flatMap((e) => ("text" in e ? [e.text] : []))

// writes each character as one byte, like a file from another application
const fileWithBytes = (...texts: string[]) => write([textEvents(texts)], 480)

const readTexts = (data: Uint8Array) => getTexts(readMidiFile(data).tracks)

const openTestFile = (name: string) =>
  fs.readFileSync(path.join(__dirname, "../../testdata", name))

describe("text in MIDI files", () => {
  it("keeps Japanese track names and lyrics", () => {
    const song = emptySong()
    const track = song.tracks[1]
    track.setName("ボーカル")
    track.addEvent<TrackEventOf<LyricsEvent>>({
      type: "meta",
      subtype: "lyrics",
      text: "あ",
      tick: 480,
    })

    const saved = songFromMidi(songToMidi(song)).tracks[1]

    expect(saved.name).toBe("ボーカル")
    expect(saved.events).toContainEqual(
      expect.objectContaining({ subtype: "lyrics", text: "あ", tick: 480 }),
    )
  })

  it.each([
    "ボーカル",
    "主旋律",
    "Café",
    "Ã©",
    "Łódź",
    "🎹",
    "\u0082\u00a0",
    "",
  ])("writes and reads %j", (text) => {
    expect(readTexts(writeMidiFile([textEvents([text])], 480))).toEqual([text])
  })

  it("writes UTF-8", () => {
    const file = writeMidiFile([textEvents(["あ"])], 480)
    expect(getTexts(read(file).tracks)).toEqual([fromHex("e3 81 82")])
  })

  it("reads Shift_JIS, also in texts without kana", () => {
    // ピアノ, 作曲
    const file = fileWithBytes(
      fromHex("83 73 83 41 83 6d"),
      fromHex("8d ec 8b c8"),
    )
    expect(readTexts(file)).toEqual(["ピアノ", "作曲"])
  })

  it("does not take Latin-1 for Shift_JIS", () => {
    const texts = ["écran", "Über", "Señor"]
    expect(readTexts(fileWithBytes(...texts))).toEqual(texts)
  })

  it("does not change the bytes of text that it can not decode", () => {
    // 钢琴 in GBK, Latin-1, and 作曲 in Shift_JIS without kana in the file
    const texts = [fromHex("b8 d6 c7 d9"), "Café", fromHex("8d ec 8b c8")]
    const saved = writeMidiFile(
      readMidiFile(fileWithBytes(...texts)).tracks,
      480,
    )
    expect(getTexts(read(saved).tracks)).toEqual(texts)
  })
})

describe("writeMidiFile", () => {
  it("keeps content that is longer than 127 bytes", () => {
    const text = "あ".repeat(100)
    const data = [...Array(20000).fill(1), 0xf7]
    const events: AnyEvent[] = [
      { deltaTime: 0, type: "sysEx", data },
      { deltaTime: 10, type: "meta", subtype: "sequencerSpecific", data },
      ...textEvents([text]),
    ]
    expect(readMidiFile(writeMidiFile([events], 480)).tracks).toEqual([events])
  })

  it("writes the same bytes as midifile-ts for events without text", () => {
    const { tracks, header } = read(openTestFile("tracks.mid"))
    const withoutText = tracks.map((t) => t.filter((e) => !("text" in e)))
    expect(writeMidiFile(withoutText, header.ticksPerBeat)).toEqual(
      write(withoutText, header.ticksPerBeat),
    )
  })
})
