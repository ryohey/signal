import { sortedIndexBy } from "lodash-es"
import { isLyricsEvent, isNoteEvent } from "../../event/identify"
import type {
  LyricsTrackEvent,
  NoteEvent,
  TrackEvent,
} from "../../event/TrackEvent"
import { getAll, getEventById } from "./primitives"
import type { TrackEventsQuery } from "./type"

// Events are ordered by tick, so this does not look at the whole track
export const getEventsAtTick =
  (tick: number): TrackEventsQuery<readonly TrackEvent[]> =>
  (context) => {
    const events = getAll()(context)
    const start = sortedIndexBy<{ tick: number }>(
      events as TrackEvent[],
      { tick },
      (e) => e.tick,
    )
    let end = start
    while (events[end]?.tick === tick) {
      end++
    }
    return events.slice(start, end)
  }

export const getLinkedLyrics =
  (noteId: number): TrackEventsQuery<readonly LyricsTrackEvent[]> =>
  (events) => {
    const note = getEventById(noteId)(events)
    if (note === undefined || !isNoteEvent(note)) {
      return []
    }
    return getEventsAtTick(note.tick)(events)
      .filter(isLyricsEvent)
      .filter((e) => e.noteId === noteId)
  }

export const getNoteLyric =
  (noteId: number): TrackEventsQuery<LyricsTrackEvent | undefined> =>
  (events) =>
    getLinkedLyrics(noteId)(events)[0]

// The note at the tick, unless there are several
export const getSingleNoteAtTick =
  (tick: number): TrackEventsQuery<NoteEvent | undefined> =>
  (events) => {
    const notes = getEventsAtTick(tick)(events).filter(isNoteEvent)
    return notes.length === 1 ? notes[0] : undefined
  }
