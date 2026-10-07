import type { MouseDownHandler } from "../../../gesture/MouseGesture"
import { useCreateNoteGesture } from "./useCreateNoteGesture"
import { useSelectNoteGesture } from "./useSelectNoteGesture"

export const usePencilGesture = (): MouseDownHandler => {
  "use memo"
  const createNoteGesture = useCreateNoteGesture()
  const selectNoteGesture = useSelectNoteGesture()

  return (e) => {
    switch (e.button) {
      case 0: {
        if (e.shiftKey || e.metaKey) {
          return selectNoteGesture(e)
        } else {
          return createNoteGesture(e)
        }
      }
      default:
        return null
    }
  }
}
