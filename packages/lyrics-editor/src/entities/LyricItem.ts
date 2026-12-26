import {
  isLyricsEvent,
  isNoteEvent,
  type LyricsTrackEvent,
  type NoteEvent,
  type TrackEvent,
} from "@signal-app/core"
import { maxBy } from "lodash-es"

// A place for a lyric: a note, or a lyric that belongs to no note
export interface LyricItem {
  // stays the same while the text of a note is added, changed, or removed
  key: string
  tick: number
  // tick of the next item, undefined for the last one
  nextTick: number | undefined
  text: string
  noteId: number | undefined
  lyricId: number | undefined
}

const createItem = (
  tick: number,
  note: NoteEvent | undefined,
  lyric: LyricsTrackEvent | undefined,
): Omit<LyricItem, "nextTick"> => ({
  key: note !== undefined ? `note-${note.id}` : `lyric-${lyric?.id}`,
  tick,
  text: lyric?.text ?? "",
  noteId: note?.id,
  lyricId: lyric?.id,
})

const getItemsAtTick = (
  tick: number,
  events: readonly TrackEvent[],
): Omit<LyricItem, "nextTick">[] => {
  const notes = events.filter(isNoteEvent)
  const lyrics = events.filter(isLyricsEvent)

  if (lyrics.length === 0) {
    // The highest note of a chord is usually the melody
    const note = maxBy(notes, (e) => e.noteNumber)
    return note === undefined ? [] : [createItem(tick, note, undefined)]
  }

  const linkedNoteIds = new Set(lyrics.map((e) => e.noteId))
  return lyrics.map((lyric, i) => {
    const note = notes.find((e) => e.id === lyric.noteId)
    if (note !== undefined) {
      return createItem(tick, note, lyric)
    }
    // Editing this lyric gives it to the note
    const isForSingleNote =
      i === 0 && notes.length === 1 && !linkedNoteIds.has(notes[0].id)
    return createItem(tick, isForSingleNote ? notes[0] : undefined, lyric)
  })
}

// `events` must be ordered by tick, like the events of a track
export const getLyricItems = (events: readonly TrackEvent[]): LyricItem[] => {
  const eventsByTick = new Map<number, TrackEvent[]>()
  for (const e of events) {
    if (isNoteEvent(e) || isLyricsEvent(e)) {
      const group = eventsByTick.get(e.tick)
      if (group === undefined) {
        eventsByTick.set(e.tick, [e])
      } else {
        group.push(e)
      }
    }
  }
  const groups = [...eventsByTick]
  return groups.flatMap(([tick, events], i) =>
    getItemsAtTick(tick, events).map((item) => ({
      ...item,
      nextTick: groups[i + 1]?.[0],
    })),
  )
}
