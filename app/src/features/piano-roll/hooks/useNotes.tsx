import type { Rect } from "@signal-app/geometry"
import type { NoteEvent } from "@signal-app/pianoroll-editor"
import { useNoteEvents } from "./useEventView"
import { useIsRhythmTrack } from "./useIsRhythmTrack"
import { useNoteCoordTransform } from "./useNoteCoordTransform"
import { usePianoRoll } from "./usePianoRoll"

export type PianoNoteItem = Rect & {
  id: number
  velocity: number
  noteNumber: number
  isSelected: boolean
}

export function useNotes(): PianoNoteItem[] {
  "use memo"
  const { selectedNoteIds } = usePianoRoll()
  const { transform } = useNoteCoordTransform()
  const isRhythmTrack = useIsRhythmTrack()
  const noteEvents = useNoteEvents()
  const getRect = (e: NoteEvent) =>
    isRhythmTrack ? transform.getDrumRect(e) : transform.getRect(e)

  const selectedNoteIdSet = new Set(selectedNoteIds)

  const notes = noteEvents.map((e) => {
    const bounds = getRect(e)
    const isSelected = selectedNoteIdSet.has(e.id)
    return {
      ...bounds,
      id: e.id,
      velocity: e.velocity,
      noteNumber: e.noteNumber,
      isSelected,
    }
  })

  return notes
}
