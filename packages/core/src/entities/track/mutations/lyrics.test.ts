import { describe, expect, it } from "vitest"
import { isLyricsEvent, isNoteEvent } from "../../event/identify"
import type { LyricsTrackEvent, NoteEvent } from "../../event/TrackEvent"
import { Track } from "../Track"

const note = (tick: number, noteNumber = 60) => ({
  type: "channel" as const,
  subtype: "note" as const,
  tick,
  duration: 120,
  noteNumber,
  velocity: 100,
})

const lyric = (tick: number, text: string) => ({
  type: "meta" as const,
  subtype: "lyrics" as const,
  tick,
  text,
})

const createTrack = () => {
  const track = new Track()
  track.channel = 0
  return track
}

const lyricsOf = (track: Track) =>
  track.events
    .filter(isLyricsEvent)
    .map(({ tick, text, noteId }) => ({ tick, text, noteId }))

describe("lyrics of notes", () => {
  it("adds, changes, and removes the lyric of a note", () => {
    const track = createTrack()
    const { id } = track.addEvent<NoteEvent>(note(480))

    track.setNoteLyric(id, "la")
    expect(lyricsOf(track)).toEqual([{ tick: 480, text: "la", noteId: id }])

    track.setNoteLyric(id, "li")
    expect(lyricsOf(track)).toEqual([{ tick: 480, text: "li", noteId: id }])

    track.setNoteLyric(id, "")
    expect(lyricsOf(track)).toEqual([])
  })

  it("moves and removes the lyric with its note only", () => {
    const track = createTrack()
    const a = track.addEvent<NoteEvent>(note(480, 60))
    const b = track.addEvent<NoteEvent>(note(480, 64))
    track.setNoteLyric(a.id, "a")
    track.setNoteLyric(b.id, "b")

    track.updateEvent<NoteEvent>(a.id, { tick: 960 })
    expect(lyricsOf(track)).toEqual([
      { tick: 480, text: "b", noteId: b.id },
      { tick: 960, text: "a", noteId: a.id },
    ])

    track.removeEvent(b.id)
    expect(lyricsOf(track)).toEqual([{ tick: 960, text: "a", noteId: a.id }])
  })

  it("keeps the link when a note and its lyric move in one update", () => {
    const track = createTrack()
    const { id } = track.addEvent<NoteEvent>(note(480))
    track.setNoteLyric(id, "la")
    const lyricId = track.getNoteLyric(id)?.id as number

    track.updateEvents([
      { id: lyricId, tick: 960 },
      { id, tick: 960 },
    ])

    expect(lyricsOf(track)).toEqual([{ tick: 960, text: "la", noteId: id }])
  })

  it("unlinks a lyric that is moved away from its note", () => {
    const track = createTrack()
    const { id } = track.addEvent<NoteEvent>(note(480))
    track.setNoteLyric(id, "la")

    track.updateEvent<LyricsTrackEvent>(track.getNoteLyric(id)?.id as number, {
      tick: 720,
    })
    track.removeEvent(id)

    expect(lyricsOf(track)).toEqual([
      { tick: 720, text: "la", noteId: undefined },
    ])
  })

  it("linkLyrics links lyrics to single notes on the same tick", () => {
    const track = createTrack()
    const [single] = track.addEvents<NoteEvent>([
      note(0),
      note(480, 60),
      note(480, 64),
    ])
    track.addEvents([lyric(0, "a"), lyric(480, "chord"), lyric(700, "none")])

    track.linkLyrics()

    expect(lyricsOf(track)).toEqual([
      { tick: 0, text: "a", noteId: single.id },
      { tick: 480, text: "chord", noteId: undefined },
      { tick: 700, text: "none", noteId: undefined },
    ])
  })

  it("links the lyrics of a copied track to its own notes", () => {
    const track = createTrack()
    track.addEvent(lyric(0, "removed later"))
    const { id } = track.addEvent<NoteEvent>(note(480))
    track.setNoteLyric(id, "la")
    track.removeEvent(track.events[0].id)

    const clone = track.clone()
    const cloned = clone.events.find(isNoteEvent) as NoteEvent
    expect(cloned.id).not.toBe(id)
    expect(clone.getNoteLyric(cloned.id)?.text).toBe("la")
  })

  it("does not link a copied lyric when its note is not copied", () => {
    const track = createTrack()
    const { id } = track.addEvent<NoteEvent>(note(480))
    track.setNoteLyric(id, "la")

    const copy = createTrack()
    copy.addEvent<NoteEvent>(note(0))
    copy.addEvents(track.events.filter(isLyricsEvent))

    expect(lyricsOf(copy)).toEqual([
      { tick: 480, text: "la", noteId: undefined },
    ])
  })

  it("keeps the link in a snapshot for undo", () => {
    const track = createTrack()
    const { id } = track.addEvent<NoteEvent>(note(480))
    track.setNoteLyric(id, "la")

    const restored = Track.deserialize(structuredClone(track.serialize()))
    restored.updateEvent<NoteEvent>(id, { tick: 0 })

    expect(lyricsOf(restored)).toEqual([{ tick: 0, text: "la", noteId: id }])
  })
})
