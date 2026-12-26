import type { Track } from "@signal-app/core"
import { describe, expect, it } from "vitest"
import { getEventIdsInSelection, getEventsClipboardData } from "../queries"
import { addNoteToTrack, createSongArrangeEditor } from "../testUtils"
import { duplicateSelection, moveEvents, pasteEventsAt } from "./composed"

const selection = {
  fromTick: 0,
  toTick: 50,
  fromTrackIndex: 0,
  toTrackIndex: 1,
}

const setup = () => {
  const { editor, tracks } = createSongArrangeEditor(2)
  // so the ids in the two tracks differ
  addNoteToTrack(tracks[1], { tick: 5000 })
  addNoteToTrack(tracks[1], { tick: 5000 })
  const note = addNoteToTrack(tracks[0], { tick: 10 })
  tracks[0].setNoteLyric(note.id, "la")
  return { editor, tracks }
}

// lyrics that belong to a note, with the tick of the note
const lyricsOf = (track: Track) =>
  track.events.flatMap((e) => {
    const lyric = track.getNoteLyric(e.id)
    return lyric === undefined ? [] : [[e.tick, lyric.text]]
  })

describe("lyrics in a selection", () => {
  it("move with their notes, also to another track", () => {
    const { editor, tracks } = setup()

    const ids = moveEvents(getEventIdsInSelection(selection)(editor), {
      tick: 5,
      trackIndex: 0,
    })(editor)
    expect(lyricsOf(tracks[0])).toEqual([[15, "la"]])

    moveEvents(ids, { tick: 5, trackIndex: 1 })(editor)
    expect(tracks[0].events).toEqual([])
    expect(lyricsOf(tracks[1])).toEqual([[20, "la"]])
  })

  it("belong to the copied notes after duplicating and pasting", () => {
    const { editor, tracks } = setup()

    const data = getEventsClipboardData(selection)(editor)
    duplicateSelection(selection)(editor)
    pasteEventsAt(data, 100, 1)(editor)

    expect(lyricsOf(tracks[0])).toEqual([
      [10, "la"],
      [60, "la"],
    ])
    expect(lyricsOf(tracks[1])).toEqual([[110, "la"]])
  })
})
