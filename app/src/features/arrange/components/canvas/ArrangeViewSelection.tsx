import { HitArea } from "@ryohey/webgl-react"
import type { ArrangeSelection } from "@signal-app/arrange-editor"
import type { Rect } from "@signal-app/geometry"
import { Selection } from "../../../../components/GLNodes/Selection"
import type { TickTransform } from "../../../../entities/transform/TickTransform"
import { getClientPos } from "../../../../helpers/mouseEvent"
import { useTickScroll } from "../../../../hooks/useTickScroll"
import type { ArrangeCoordTransform } from "../../entities/ArrangeCoordTransform"
import { useArrangeTransform } from "../../hooks/useArrangeTransform"
import { useArrangeView } from "../../hooks/useArrangeView"
import { useMoveSelectionGesture } from "../../hooks/useMoveSelectionGesture"

const getSelectionRect = (
  selection: ArrangeSelection,
  tickTransform: TickTransform,
  trackTransform: ArrangeCoordTransform,
): Rect => {
  const x = tickTransform.getX(selection.fromTick)
  const right = tickTransform.getX(selection.toTick)
  const y = trackTransform.getY(selection.fromTrackIndex)
  const bottom = trackTransform.getY(selection.toTrackIndex)
  return {
    x,
    width: right - x,
    y,
    height: bottom - y,
  }
}

export const ArrangeViewSelection = ({ zIndex }: { zIndex: number }) => {
  const { selection } = useArrangeView()
  const { trackTransform } = useArrangeTransform()
  const { transform: tickTransform } = useTickScroll()
  const moveSelectionGesture = useMoveSelectionGesture()

  const selectionRect =
    selection === null
      ? null
      : getSelectionRect(selection, tickTransform, trackTransform)

  const onPointerDown = (e: PointerEvent) => {
    if (selectionRect === null || e.button !== 0) {
      return
    }
    e.stopPropagation()
    const startClientPos = getClientPos(e)
    moveSelectionGesture(e, startClientPos, selectionRect)
  }

  if (selectionRect === null) {
    return <></>
  }

  return (
    <>
      <Selection rect={selectionRect} zIndex={zIndex} isActive={true} />
      <HitArea
        bounds={selectionRect}
        zIndex={zIndex}
        onPointerDown={onPointerDown}
      />
    </>
  )
}
