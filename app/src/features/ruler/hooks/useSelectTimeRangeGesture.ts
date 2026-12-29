import type { Range } from "@signal-app/core"
import type { PointerEvent } from "react"
import { useQuantizer } from "../../../hooks/useQuantizer"
import { useScrollingDrag } from "../../../hooks/useScrollingDrag"
import { useTickScroll } from "../../../hooks/useTickScroll"

// A click with a slightly shaky hand should not select a range
const DRAG_THRESHOLD = 4

export const useSelectTimeRangeGesture = ({
  onSelect,
}: {
  onSelect: (range: Range, pointerType: string) => void
}) => {
  const { transform, scrollLeft } = useTickScroll()
  const { quantizeFloor, quantizeCeil } = useQuantizer()
  const observeDrag = useScrollingDrag()

  return (e: PointerEvent) => {
    // Ctrl and Alt set the loop
    if (e.button !== 0 || e.ctrlKey || e.altKey) {
      return
    }

    const { pointerType } = e
    const startX = e.nativeEvent.offsetX + scrollLeft
    let isStarted = false

    observeDrag(e.nativeEvent, {
      onMouseMove: (_e, delta) => {
        if (!isStarted && Math.abs(delta.x) < DRAG_THRESHOLD) {
          return
        }
        isStarted = true
        const ticks = [startX, startX + delta.x].map((x) =>
          Math.max(0, transform.getTick(x)),
        )
        onSelect(
          [quantizeFloor(Math.min(...ticks)), quantizeCeil(Math.max(...ticks))],
          pointerType,
        )
      },
    })
  }
}
