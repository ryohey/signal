import { Point, Rect } from "@signal-app/geometry"
import { getOffsetPos } from "../../../../helpers/mouseEvent"
import { useTickScroll } from "../../../../hooks/useTickScroll"
import { usePianoRollTool } from "../../../piano-roll/hooks/usePianoRollTool"
import type { ControlCoordTransform } from "../../entities/ControlCoordTransform"
import { useDragSelectionGesture } from "../../gestures/useDragSelectionGesture"
import { useControlSelection } from "../../hooks/useControlSelection"
import { LineGraphItems } from "./LineGraphItems"

export const ControlLineGraphItems = ({
  items,
  zIndex,
  width,
  lineWidth,
  circleRadius,
  controlTransform,
}: {
  items: {
    x: number
    y: number
    id: number
  }[]
  zIndex: number
  width: number
  lineWidth: number
  circleRadius: number
  controlTransform: ControlCoordTransform
}) => {
  const { selectedEventIds } = useControlSelection()
  const tool = usePianoRollTool()
  const { scrollLeft } = useTickScroll()
  const dragSelectionGesture = useDragSelectionGesture()

  const controlPoints = items.map((p) => ({
    ...Rect.fromPointWithSize(p, circleRadius * 2),
    id: p.id,
  }))

  const getLocal = (e: PointerEvent): Point =>
    Point.add(getOffsetPos(e), { x: scrollLeft, y: 0 })

  const handlePointerDownItem = (e: PointerEvent, hitEventId: number) => {
    if (tool !== "selection") {
      return
    }
    e.stopPropagation()
    const local = getLocal(e)
    dragSelectionGesture(e, hitEventId, local, controlTransform)
  }

  return (
    <LineGraphItems
      scrollLeft={scrollLeft}
      width={width}
      items={items}
      selectedEventIds={selectedEventIds}
      controlPoints={controlPoints}
      lineWidth={lineWidth}
      zIndex={zIndex}
      onPointerDownItem={handlePointerDownItem}
    />
  )
}
