import type { PointerDownHandler } from "../../../gesture/PointerDownHandler"
import { usePianoRoll } from "../hooks/usePianoRoll"

export const useRemoveNoteFromSelectionGesture = (): PointerDownHandler<
  [number]
> => {
  const { selectedNoteIds, setSelectedNoteIds } = usePianoRoll()

  return (_e, noteId) => {
    if (selectedNoteIds.length === 0) {
      return
    }

    setSelectedNoteIds(selectedNoteIds.filter((id) => id !== noteId))
  }
}
