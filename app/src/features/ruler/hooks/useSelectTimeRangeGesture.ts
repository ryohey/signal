import type { Range } from "@signal-app/core"
import type { PointerEvent } from "react"
import { observeDrag } from "../../../helpers/observeDrag"
import { useQuantizer } from "../../../hooks/useQuantizer"
import { useTickScroll } from "../../../hooks/useTickScroll"

// A click with a slightly shaky hand should not select a range
const DRAG_THRESHOLD = 4

export const useSelectTimeRangeGesture = ({
  selectTimeRange,
}: {
  selectTimeRange: (range: Range) => void
}) => {
  const { transform, scrollLeft } = useTickScroll()
  const { quantizeFloor, quantizeCeil } = useQuantizer()

  return (e: PointerEvent) => {
    // The range is only used in the context menu, which a finger cannot open.
    // Ctrl and Alt set the loop.
    if (e.button !== 0 || e.pointerType === "touch" || e.ctrlKey || e.altKey) {
      return
    }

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
        selectTimeRange([
          quantizeFloor(Math.min(...ticks)),
          quantizeCeil(Math.max(...ticks)),
        ])
      },
    })
  }
}
