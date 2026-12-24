import type { PointerDownHandler } from "../../../gesture/PointerDownHandler"
import { usePreviewNote } from "../../../hooks/usePreviewNote"
import { useTrackSelector } from "../../../hooks/useTrackSelector"
import { useSelectNote } from "../hooks/selection"
import { usePianoRoll } from "../hooks/usePianoRoll"
import { useMoveDraggableGesture } from "./useMoveDraggableGesture"

export function useDragNoteEdgeGesture(
  edge: "left" | "right" | "center",
): PointerDownHandler<[{ id: number; noteNumber: number }]> {
  const { selectedTrackId, selectedNoteIds, setLastNoteDuration } =
    usePianoRoll()
  const channel = useTrackSelector(selectedTrackId, (track) => track.channel)
  const selectNote = useSelectNote()
  const moveDraggableAction = useMoveDraggableGesture()
  const { previewNoteOn, previewNoteOff } = usePreviewNote(selectedTrackId)

  return (e, note) => {
    if (channel === undefined) {
      return
    }

    const isSelected = selectedNoteIds.includes(note.id)

    if (!isSelected) {
      selectNote(note.id)
    }

    const newSelectedNoteIds = isSelected ? selectedNoteIds : [note.id]

    previewNoteOn(note.noteNumber)

    moveDraggableAction(
      e,
      { type: "note", position: edge, noteId: note.id },
      newSelectedNoteIds
        .filter((id) => id !== note.id)
        .map((noteId) => ({
          type: "note",
          position: edge,
          noteId,
        })),
      {
        onChange(_e, { oldPosition, newPosition, updatedNotes }) {
          // save last note duration
          if (oldPosition.tick !== newPosition.tick) {
            const newNote = updatedNotes.find((n) => n.id === note.id)
            if (newNote) {
              setLastNoteDuration(newNote.duration)
            }
          }
          if (oldPosition.noteNumber !== newPosition.noteNumber) {
            previewNoteOff()
            previewNoteOn(newPosition.noteNumber)
          }
        },
        onMouseUp() {
          previewNoteOff()
        },
        onClick(e) {
          if (!e.shiftKey) {
            selectNote(note.id)
          }
        },
      },
    )
  }
}

export const useDragNoteLeftGesture = () => useDragNoteEdgeGesture("left")
export const useDragNoteRightGesture = () => useDragNoteEdgeGesture("right")
export const useDragNoteCenterGesture = () => useDragNoteEdgeGesture("center")
