import { Point } from "@signal-app/geometry"
import type { PointerDownHandler } from "../../../gesture/PointerDownHandler"
import { observeDrag } from "../../../helpers/observeDrag"
import { useTickScroll } from "../../../hooks/useTickScroll"
import { useNoteCoordTransform } from "../hooks/useNoteCoordTransform"

export const useDragScrollGesture = (): PointerDownHandler => {
  const { scrollBy } = useNoteCoordTransform()
  const { setAutoScroll } = useTickScroll()

  return (e) => {
    let lastDelta: Point = { x: 0, y: 0 }

    observeDrag(e, {
      onMouseMove: (_e, delta) => {
        const { x, y } = Point.sub(delta, lastDelta)
        lastDelta = delta
        scrollBy(x, y)
        setAutoScroll(false)
      },
    })
  }
}
