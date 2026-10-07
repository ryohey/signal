import type { MouseDownHandler } from "../../../gesture/MouseGesture"
import { useCreateSelectionGesture } from "./useCreateSelectionGesture"

export const useSelectionGesture = (): MouseDownHandler => {
  const createSelectionAction = useCreateSelectionGesture()

  return (e) => {
    if (e.relatedTarget) {
      return null
    }

    if (e.button === 0) {
      return createSelectionAction(e)
    }

    return null
  }
}
