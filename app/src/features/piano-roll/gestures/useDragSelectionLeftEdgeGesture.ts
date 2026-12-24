import type { PointerDownHandler } from "../../../gesture/PointerDownHandler"
import { useMoveDraggableGesture } from "./useMoveDraggableGesture"

export const useDragSelectionLeftEdgeGesture = (): PointerDownHandler<
  [readonly number[]]
> => {
  const moveDraggableAction = useMoveDraggableGesture()

  return (e, selectedNoteIds) => {
    moveDraggableAction(
      e,
      {
        type: "selection",
        position: "left",
      },
      selectedNoteIds.map((noteId) => ({
        type: "note",
        position: "left",
        noteId,
      })),
    )
  }
}
