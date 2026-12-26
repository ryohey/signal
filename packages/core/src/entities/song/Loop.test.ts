import { describe, expect, it } from "vitest"
import { Loop } from "./Loop"
import { Song } from "./Song"
import { emptySong } from "./SongFactory"

const loop = { begin: 960, end: 2880 }

describe("Loop", () => {
  it("keeps the start before the end", () => {
    const song = emptySong()
    song.setLoopBegin(960)
    expect(song.loop).toEqual({ begin: 960, end: 960 })
    song.setLoopEnd(2880)
    expect(song.loop).toEqual(loop)
    song.setLoopBegin(3840)
    expect(song.loop).toEqual({ begin: 3840, end: 3840 })
    song.setLoopEnd(480)
    expect(song.loop).toEqual({ begin: 480, end: 480 })
  })

  it("makes the song unsaved only when it changes", () => {
    const song = emptySong()
    song.loop = loop
    expect(song.isSaved).toBe(false)
    song.isSaved = true
    song.loop = { ...loop }
    expect(song.isSaved).toBe(true)
  })

  it("is part of the serialized song", () => {
    const song = emptySong()
    song.loop = loop
    expect(Song.deserialize(song.serialize()).loop).toEqual(loop)
  })

  it.each([
    ["before", 0, { begin: 1440, end: 3360 }],
    ["at the start", 960, { begin: 1440, end: 3360 }],
    ["inside", 1920, { begin: 960, end: 3360 }],
    ["at the end", 2880, loop],
    ["after", 3840, loop],
  ])("follows time inserted %s", (_, tick, expected) => {
    expect(Loop.insertTime(loop, tick, 480)).toEqual(expected)
  })

  it.each([
    ["before", [0, 480], { begin: 480, end: 2400 }],
    ["over the start", [480, 1920], { begin: 480, end: 1440 }],
    ["inside", [1440, 1920], { begin: 960, end: 2400 }],
    ["over the end", [1920, 3840], { begin: 960, end: 1920 }],
    ["after", [2880, 3840], loop],
    ["around", [0, 3840], null],
  ] as const)("follows time deleted %s", (_, range, expected) => {
    expect(Loop.deleteTime(loop, range)).toEqual(expected)
  })

  it("keeps a single point when time is inserted or deleted", () => {
    const point = { begin: 960, end: 960 }
    expect(Loop.insertTime(point, 960, 480)).toEqual({ begin: 1440, end: 1440 })
    expect(Loop.deleteTime(point, [0, 480])).toEqual({ begin: 480, end: 480 })
  })
})
