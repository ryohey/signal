import {
  isEventOverlapRange,
  isNoteEvent,
  type Range,
  type TrackEventStore,
  type TrackId,
} from "@signal-app/core"
import type { NoteEvent } from "@signal-app/pianoroll-editor"
import { useSyncTrackQuery } from "../../../hooks/useSyncTrackQuery"
import { useTickScroll } from "../../../hooks/useTickScroll"
import { useTrackSelector } from "../../../hooks/useTrackSelector"
import { useNoteCoordTransform } from "./useNoteCoordTransform"

const ghostNotesQuery =
  (tickRange: Range) =>
  (track: TrackEventStore): readonly NoteEvent[] =>
    track.getEvents().filter(isEventOverlapRange(tickRange)).filter(isNoteEvent)

export function useGhostNotes(trackId: TrackId) {
  const { transform } = useNoteCoordTransform()
  const { tickRange } = useTickScroll()
  const isRhythmTrack =
    useTrackSelector(trackId, (track) => track.isRhythmTrack) ?? false
  const query = ghostNotesQuery(tickRange)
  const noteEvents = useSyncTrackQuery(trackId, query, isNoteEvent) ?? []

  const getRect = (e: NoteEvent) =>
    isRhythmTrack ? transform.getDrumRect(e) : transform.getRect(e)

  const notes = noteEvents.map((e) => {
    const rect = getRect(e)
    return {
      ...rect,
      id: e.id,
      velocity: 127, // draw opaque when ghost
      noteNumber: e.noteNumber,
      isSelected: false,
    }
  })

  return { notes, isRhythmTrack }
}
