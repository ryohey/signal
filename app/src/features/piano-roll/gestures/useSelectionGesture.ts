import type { PointerDownHandler } from "../../../gesture/PointerDownHandler"
import { useCreateSelectionGesture } from "./useCreateSelectionGesture"

export const useSelectionGesture = (): PointerDownHandler => {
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
