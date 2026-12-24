import { type ArrangePoint, ArrangeSelection } from "@signal-app/arrange-editor"
import { Point } from "@signal-app/geometry"
import type { PointerEvent } from "react"
import type { PointerDownHandler } from "../../../gesture/PointerDownHandler"
import { getClientPos } from "../../../helpers/mouseEvent"
import { observeDrag } from "../../../helpers/observeDrag"
import { usePlayer } from "../../../hooks/usePlayer"
import { useQuantizer } from "../../../hooks/useQuantizer"
import { useArrangeEditor } from "./useArrangeEditor"
import { useArrangeTransform } from "./useArrangeTransform"
import { useArrangeView } from "./useArrangeView"

export const useCreateSelectionGesture = (): PointerDownHandler<
  [Point, Point],
  PointerEvent
> => {
  const { setPosition, getIsPlaying } = usePlayer()
  const { setSelectedTrackIndex, resetSelection, setSelection } =
    useArrangeView()
  const { trackTransform } = useArrangeTransform()
  const { quantizeRound, quantizeFloor, quantizeCeil } = useQuantizer()
  const arrangeEditor = useArrangeEditor()

  const selectionFromPoints = (start: ArrangePoint, end: ArrangePoint) =>
    ArrangeSelection.fromPoints(
      start,
      end,
      { quantizeFloor, quantizeCeil },
      arrangeEditor.getTrackCount(),
    )

  return (e, startClientPos, startPosPx) => {
    const startPos = trackTransform.getArrangePoint(startPosPx)
    resetSelection()

    if (!getIsPlaying()) {
      setPosition(quantizeRound(startPos.tick))
    }

    setSelectedTrackIndex(Math.floor(startPos.trackIndex))

    let selection: ArrangeSelection | null = null

    observeDrag(e.nativeEvent, {
      onMouseMove: (e) => {
        const deltaPx = Point.sub(getClientPos(e), startClientPos)
        const selectionToPx = Point.add(startPosPx, deltaPx)
        const endPos = trackTransform.getArrangePoint(selectionToPx)
        selection = selectionFromPoints(startPos, endPos)
        setSelection(selection)
      },
    })
  }
}
