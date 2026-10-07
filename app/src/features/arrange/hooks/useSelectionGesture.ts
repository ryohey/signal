import type { Point } from "@signal-app/geometry"
import { type MouseEvent, useCallback } from "react"
import type { MouseDownHandler } from "../../../gesture/MouseGesture"
import { getClientPos } from "../../../helpers/mouseEvent"
import { useTickScroll } from "../../../hooks/useTickScroll"
import { useCreateSelectionGesture } from "./useCreateSelectionGesture"
import { useTrackScroll } from "./useTrackScroll"

export const useSelectionGesture = (): MouseDownHandler<[], MouseEvent> => {
  "use memo"
  const { scrollTop } = useTrackScroll()
  const { scrollLeft } = useTickScroll()
  const createSelectionGesture = useCreateSelectionGesture()

  return useCallback(
    (e) => {
      const startPosPx: Point = {
        x: e.nativeEvent.offsetX + scrollLeft,
        y: e.nativeEvent.offsetY + scrollTop,
      }
      const startClientPos = getClientPos(e.nativeEvent)
      createSelectionGesture(e, startClientPos, startPosPx)
    },
    [scrollLeft, scrollTop, createSelectionGesture],
  )
}
