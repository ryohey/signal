import type { InterpolationPoint } from "@signal-app/core"
import { Point } from "@signal-app/geometry"
import { useState } from "react"
import type { PointerDownHandler } from "../../../gesture/PointerDownHandler"
import { getClientPos } from "../../../helpers/mouseEvent"
import { observeDrag } from "../../../helpers/observeDrag"
import { useHistory } from "../../../hooks/useHistory"
import { useQuantizer } from "../../../hooks/useQuantizer"
import type { ControlCoordTransform } from "../entities/ControlCoordTransform"
import { useControlEditor } from "../hooks/useControlEditor"
import { useControlSelection } from "../hooks/useControlSelection"

export type CurveDragState = { start: Point; end: Point }

export type CurveType = "linear" | "easeIn" | "easeOut"
export const curveTypes = ["easeIn", "easeOut"] as CurveType[]

export const curveEasings: Record<CurveType, (t: number) => number> = {
  linear: (t) => t,
  easeIn: (t) => (t * t + 1 - Math.cos((t * Math.PI) / 2)) / 2,
  easeOut: (t) => (Math.sin((t * Math.PI) / 2) + t * (2 - t)) / 2,
}

const useUpdateValueEventsWithCurve = (curveType: CurveType) => {
  const { quantizeFloor, quantizeUnit } = useQuantizer()
  const controlEditor = useControlEditor()
  const easing = curveEasings[curveType]

  return (from: InterpolationPoint, to: InterpolationPoint) => {
    controlEditor.updateItemsInRangeWithEasing(
      from,
      to,
      quantizeFloor,
      quantizeUnit,
      easing,
    )
  }
}

export const useCurveGesture = (curveType: CurveType) => {
  const { setSelectedEventIds, setSelection } = useControlSelection()
  const { pushHistory } = useHistory()
  const updateValueEvents = useUpdateValueEventsWithCurve(curveType)
  const [curveDragState, setCurveDragState] = useState<CurveDragState | null>(
    null,
  )

  const gesture: PointerDownHandler<[Point, ControlCoordTransform]> = (
    e,
    startPoint,
    transform,
  ) => {
    pushHistory()

    setSelectedEventIds([])
    setSelection(null)

    const startClientPos = getClientPos(e)
    setCurveDragState({ start: startPoint, end: startPoint })

    observeDrag(e, {
      onMouseMove(e) {
        const posPx = getClientPos(e)
        const deltaPx = Point.sub(posPx, startClientPos)
        const endPoint = Point.add(startPoint, deltaPx)
        setCurveDragState({ start: startPoint, end: endPoint })
      },
      onMouseUp(e) {
        const posPx = getClientPos(e)
        const deltaPx = Point.sub(posPx, startClientPos)
        const endPoint = Point.add(startPoint, deltaPx)

        const startPos = transform.fromPosition(startPoint)
        const endValue = Math.max(
          0,
          Math.min(transform.maxValue, transform.fromPosition(endPoint).value),
        )
        const endTick = transform.getTick(endPoint.x)

        updateValueEvents(startPos, { tick: endTick, value: endValue })
        setCurveDragState(null)
      },
    })
  }

  return { gesture, curveDragState }
}
