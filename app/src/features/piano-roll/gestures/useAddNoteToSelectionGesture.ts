import type { MouseDownHandler } from "../../../gesture/MouseGesture"
import { usePianoRoll } from "../hooks/usePianoRoll"

export const useAddNoteToSelectionGesture = (): MouseDownHandler<[number]> => {
  const { selectedNoteIds, setSelectedNoteIds } = usePianoRoll()

  return (_e, noteId) => {
    setSelectedNoteIds([...selectedNoteIds, noteId])
  }
}
