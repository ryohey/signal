import { Point } from "@signal-app/geometry"
import type { PointerDownHandler } from "../../../gesture/PointerDownHandler"
import { observeDrag } from "../../../helpers/observeDrag"
import { useTickScroll } from "../../../hooks/useTickScroll"
import { useTrackScroll } from "./useTrackScroll"

export const useDragScrollGesture = (): PointerDownHandler<
  [],
  React.PointerEvent
> => {
  const { scrollTop, setScrollTop } = useTrackScroll()
  const { scrollLeft, setScrollLeftInPixels, setAutoScroll } = useTickScroll()

  const setScrollLeft = (v: number) => {
    setScrollLeftInPixels(v)
    setAutoScroll(false)
  }

  return (e) => {
    function createPoint(e: PointerEvent) {
      return { x: e.clientX, y: e.clientY }
    }
    const startPos = createPoint(e.nativeEvent)

    observeDrag(e.nativeEvent, {
      onMouseMove(e) {
        const pos = createPoint(e)
        const delta = Point.sub(pos, startPos)
        setScrollLeft(Math.max(0, scrollLeft - delta.x))
        setScrollTop(Math.max(0, scrollTop - delta.y))
      },
    })
  }
}
