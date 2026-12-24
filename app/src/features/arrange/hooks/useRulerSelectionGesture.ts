import { ArrangeSelection } from "@signal-app/arrange-editor"
import type { Range } from "@signal-app/core"
import type { PointerEvent } from "react"
import type { PointerDownHandler } from "../../../gesture/PointerDownHandler"
import { observeDrag } from "../../../helpers/observeDrag"
import { useQuantizer } from "../../../hooks/useQuantizer"
import { useTickScroll } from "../../../hooks/useTickScroll"
import { useArrangeEditor } from "./useArrangeEditor"
import { useArrangeView } from "./useArrangeView"

export const useRulerSelectionGesture = (): PointerDownHandler<
  [],
  PointerEvent
> => {
  const { setSelection } = useArrangeView()
  const { quantizeFloor, quantizeCeil } = useQuantizer()
  const arrangeEditor = useArrangeEditor()
  const { transform, scrollLeft } = useTickScroll()

  const selectionFromTickRange = (range: Range) => {
    const trackCount = arrangeEditor.getTrackCount()
    return ArrangeSelection.fromPoints(
      {
        tick: range[0],
        trackIndex: 0,
      },
      {
        tick: range[1],
        trackIndex: trackCount,
      },
      { quantizeFloor, quantizeCeil },
      trackCount,
    )
  }

  return (e: PointerEvent) => {
    if (e.button !== 0 || e.ctrlKey || e.altKey) {
      return
    }

    const startPosX = e.nativeEvent.offsetX + scrollLeft
    const startClientX = e.nativeEvent.clientX
    const startTick = transform.getTick(startPosX)

    observeDrag(e.nativeEvent, {
      onMouseMove: (e) => {
        const deltaPx = e.clientX - startClientX
        const selectionToPx = startPosX + deltaPx
        const endTick = transform.getTick(selectionToPx)
        setSelection(selectionFromTickRange([startTick, endTick]))
      },
    })
  }
}
