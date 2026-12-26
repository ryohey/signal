import type { LyricsTrackEvent, TrackEvent } from "../event/TrackEvent"

export interface TrackEventStore {
  getEvents(): readonly TrackEvent[]
  getEventById(id: number): TrackEvent | undefined
  getEventsByIds(ids: readonly number[]): readonly TrackEvent[]
  getNoteLyric(noteId: number): LyricsTrackEvent | undefined
  setNoteLyric(noteId: number, text: string): void
  addEvents<T extends TrackEvent>(
    events: readonly Omit<T, "id">[],
  ): readonly T[]
  addEvent<T extends TrackEvent>(event: Omit<T, "id">): T
  updateEvent<T extends TrackEvent>(id: number, obj: Partial<T>): T | null
  updateEvents(events: readonly Partial<TrackEvent>[]): void
  removeEvents(ids: readonly number[]): void
  removeEvent(id: number): void
}
