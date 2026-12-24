import type { PointerDownHandler } from "../../../gesture/PointerDownHandler"
import { useCloneSelection } from "../hooks/selection"
import { usePianoRoll } from "../hooks/usePianoRoll"
import { useMoveDraggableGesture } from "./useMoveDraggableGesture"

export const useMoveSelectionGesture = (): PointerDownHandler => {
  const moveDraggableAction = useMoveDraggableGesture()
  const cloneSelection = useCloneSelection()
  const { getSelectedNoteIds } = usePianoRoll()

  return (e) => {
    const isCopy = e.metaKey || e.ctrlKey

    if (isCopy) {
      cloneSelection()
    }

    return moveDraggableAction(
      e,
      { type: "selection", position: "center" },
      getSelectedNoteIds().map((noteId) => ({
        type: "note",
        position: "center",
        noteId,
      })),
    )
  }
}
