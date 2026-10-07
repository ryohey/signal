import { useCallback } from "react"
import type { MouseDownHandler } from "../../../gesture/MouseGesture"
import { useCreateSelectionGesture } from "./useCreateSelectionGesture"

export const useSelectionGesture = (): MouseDownHandler => {
  "use memo"
  const createSelectionAction = useCreateSelectionGesture()

  return useCallback(
    (e) => {
      if (e.relatedTarget) {
        return null
      }

      if (e.button === 0) {
        return createSelectionAction(e)
      }

      return null
    },
    [createSelectionAction],
  )
}
