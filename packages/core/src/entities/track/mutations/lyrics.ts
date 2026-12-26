import { isLyricsEvent, isNoteEvent } from "../../event/identify"
import type { LyricsTrackEvent, TrackEvent } from "../../event/TrackEvent"
import {
  getAll,
  getEventById,
  getNoteLyric,
  getSingleNoteAtTick,
} from "../queries"
import { addEvent, removeEvent, updateEvent } from "./primitives"
import type { TrackEventsMutator } from "./type"

// Sets the lyric of a note. An empty text removes it.
export const setNoteLyric =
  (noteId: number, text: string): TrackEventsMutator =>
  (events) => {
    const note = getEventById(noteId)(events)
    if (note === undefined || !isNoteEvent(note)) {
      return
    }
    const lyric = getNoteLyric(noteId)(events)
    if (lyric === undefined) {
      if (text !== "") {
        addEvent<LyricsTrackEvent>({
          type: "meta",
          subtype: "lyrics",
          tick: note.tick,
          text,
          noteId,
        })(events)
      }
    } else if (text === "") {
      removeEvent(lyric.id)(events)
    } else {
      updateEvent<LyricsTrackEvent>(lyric.id, { text })(events)
    }
  }

// Gives a lyric to the note on the same tick. With several notes there, it is
// not clear which one it belongs to, so the lyric stays on its own.
export const linkLyric =
  (lyricId: number): TrackEventsMutator =>
  (events) => {
    const lyric = getEventById(lyricId)(events)
    if (
      lyric === undefined ||
      !isLyricsEvent(lyric) ||
      lyric.noteId !== undefined
    ) {
      return
    }
    const note = getSingleNoteAtTick(lyric.tick)(events)
    if (note !== undefined && getNoteLyric(note.id)(events) === undefined) {
      updateEvent<LyricsTrackEvent>(lyric.id, { noteId: note.id })(events)
    }
  }

export const linkLyrics = (): TrackEventsMutator => (events) =>
  getAll()(events)
    .filter(isLyricsEvent)
    .forEach((lyric) => {
      linkLyric(lyric.id)(events)
    })

// Adds copies of events. The copies get new ids, so a copied lyric is linked to
// the copy of its note. Without its note among the copies, it is on its own.
export const addCopiedEvents =
  <T extends TrackEvent>(
    copies: readonly (Omit<T, "id"> & { id?: number })[],
  ): TrackEventsMutator<T[]> =>
  (events) => {
    const newIds = new Map<number, number>()
    const added = copies.map((copy) => {
      const event = addEvent<T>(copy)(events)
      if (copy.id !== undefined) {
        newIds.set(copy.id, event.id)
      }
      return event
    })
    return added.map((event) => {
      if (!isLyricsEvent(event) || event.noteId === undefined) {
        return event
      }
      const noteId = newIds.get(event.noteId)
      return (updateEvent<LyricsTrackEvent>(event.id, { noteId })(events) ??
        event) as T
    })
  }
