import { useCallback } from "react"
import type { MouseDownHandler } from "../../../gesture/MouseGesture"
import { usePianoRoll } from "../hooks/usePianoRoll"

export const useAddNoteToSelectionGesture = (): MouseDownHandler<[number]> => {
  "use memo"
  const { selectedNoteIds, setSelectedNoteIds } = usePianoRoll()

  return useCallback(
    (_e, noteId) => {
      setSelectedNoteIds([...selectedNoteIds, noteId])
    },
    [selectedNoteIds, setSelectedNoteIds],
  )
}
