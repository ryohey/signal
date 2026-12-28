import { type ArrangePoint, ArrangeSelection } from "@signal-app/arrange-editor"
import { Point } from "@signal-app/geometry"
import type { PointerEvent } from "react"
import { BAR_WIDTH } from "../../../components/inputs/ScrollBar"
import type { PointerDownHandler } from "../../../gesture/PointerDownHandler"
import { usePlayer } from "../../../hooks/usePlayer"
import { useQuantizer } from "../../../hooks/useQuantizer"
import { useScrollingDrag } from "../../../hooks/useScrollingDrag"
import { useArrangeEditor } from "./useArrangeEditor"
import { useArrangeTransform } from "./useArrangeTransform"
import { useArrangeView } from "./useArrangeView"
import { useTrackScroll } from "./useTrackScroll"

export const useCreateSelectionGesture = (): PointerDownHandler<
  [Point],
  PointerEvent
> => {
  const { setPosition, getIsPlaying } = usePlayer()
  const { setSelectedTrackIndex, resetSelection, setSelection } =
    useArrangeView()
  const { trackTransform } = useArrangeTransform()
  const { quantizeRound, quantizeFloor, quantizeCeil } = useQuantizer()
  const arrangeEditor = useArrangeEditor()
  const { getScrollTop, setScrollTop } = useTrackScroll()
  const observeDrag = useScrollingDrag({
    insetBottom: BAR_WIDTH,
    getScrollTop,
    setScrollTop,
  })

  const selectionFromPoints = (start: ArrangePoint, end: ArrangePoint) =>
    ArrangeSelection.fromPoints(
      start,
      end,
      { quantizeFloor, quantizeCeil },
      arrangeEditor.getTrackCount(),
    )

  return (e, startPosPx) => {
    const startPos = trackTransform.getArrangePoint(startPosPx)
    resetSelection()

    if (!getIsPlaying()) {
      setPosition(quantizeRound(startPos.tick))
    }

    setSelectedTrackIndex(Math.floor(startPos.trackIndex))

    let selection: ArrangeSelection | null = null

    observeDrag(e.nativeEvent, {
      onMouseMove: (_e, delta) => {
        const selectionToPx = Point.add(startPosPx, delta)
        const endPos = trackTransform.getArrangePoint(selectionToPx)
        selection = selectionFromPoints(startPos, endPos)
        setSelection(selection)
      },
    })
  }
}
