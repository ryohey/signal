import type { PointerDownHandler } from "../../../gesture/PointerDownHandler"
import { usePianoRoll } from "../hooks/usePianoRoll"

export const useAddNoteToSelectionGesture = (): PointerDownHandler<
  [number]
> => {
  const { selectedNoteIds, setSelectedNoteIds } = usePianoRoll()

  return (_e, noteId) => {
    setSelectedNoteIds([...selectedNoteIds, noteId])
  }
}
