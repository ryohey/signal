import {
  isNoteEvent,
  type NoteEvent,
  type TrackColor,
  type TrackEventStore,
  type TrackId,
} from "@signal-app/core"

export type ArrangeNoteContent = {
  readonly tick: number
  readonly duration: number
  readonly noteNumber: number
  readonly velocity: number
}

export type ArrangeNote = ArrangeNoteContent & {
  readonly id: number
  readonly event: NoteEvent
  readonly trackId: TrackId
  readonly trackIndex: number
  readonly trackColor: TrackColor | undefined
}

export const getArrangeNotesInTrack =
  (trackId: TrackId, trackIndex: number, trackColor?: TrackColor) =>
  (track: TrackEventStore): readonly ArrangeNote[] =>
    track
      .getEvents()
      .filter(isNoteEvent)
      .map((event) => ({
        id: event.id,
        tick: event.tick,
        duration: event.duration,
        noteNumber: event.noteNumber,
        velocity: event.velocity,
        event,
        trackId,
        trackIndex,
        trackColor,
      }))
