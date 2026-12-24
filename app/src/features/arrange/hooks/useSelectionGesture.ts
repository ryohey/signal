import type { Point } from "@signal-app/geometry"
import type { PointerEvent } from "react"
import type { PointerDownHandler } from "../../../gesture/PointerDownHandler"
import { getClientPos } from "../../../helpers/mouseEvent"
import { useTickScroll } from "../../../hooks/useTickScroll"
import { useCreateSelectionGesture } from "./useCreateSelectionGesture"
import { useTrackScroll } from "./useTrackScroll"

export const useSelectionGesture = (): PointerDownHandler<[], PointerEvent> => {
  const { scrollTop } = useTrackScroll()
  const { scrollLeft } = useTickScroll()
  const createSelectionGesture = useCreateSelectionGesture()

  return (e) => {
    const startPosPx: Point = {
      x: e.nativeEvent.offsetX + scrollLeft,
      y: e.nativeEvent.offsetY + scrollTop,
    }
    const startClientPos = getClientPos(e.nativeEvent)
    createSelectionGesture(e, startClientPos, startPosPx)
  }
}
