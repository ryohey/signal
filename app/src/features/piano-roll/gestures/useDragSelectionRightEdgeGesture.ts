import type { PointerDownHandler } from "../../../gesture/PointerDownHandler"
import { useMoveDraggableGesture } from "./useMoveDraggableGesture"

export const useDragSelectionRightEdgeGesture = (): PointerDownHandler<
  [readonly number[]]
> => {
  const moveDraggableAction = useMoveDraggableGesture()

  return (e, selectedNoteIds) => {
    moveDraggableAction(
      e,
      {
        type: "selection",
        position: "right",
      },
      selectedNoteIds.map((noteId) => ({
        type: "note",
        position: "right",
        noteId,
      })),
    )
  }
}
