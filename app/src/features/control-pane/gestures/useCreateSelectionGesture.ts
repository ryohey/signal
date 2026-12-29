import { Point } from "@signal-app/geometry"
import type { PointerDownHandler } from "../../../gesture/PointerDownHandler"
import { usePlayer } from "../../../hooks/usePlayer"
import { useQuantizer } from "../../../hooks/useQuantizer"
import { useScrollingDrag } from "../../../hooks/useScrollingDrag"
import type { ControlCoordTransform } from "../entities/ControlCoordTransform"
import type { ControlSelection } from "../entities/ControlSelection"
import { useControlSelection } from "../hooks/useControlSelection"

export const useCreateSelectionGesture = (): PointerDownHandler<
  [Point, ControlCoordTransform, (selection: ControlSelection) => number[]]
> => {
  const { setPosition, getIsPlaying } = usePlayer()
  const { setSelectedEventIds, setSelection } = useControlSelection()
  const { quantizeRound } = useQuantizer()
  const observeDrag = useScrollingDrag()

  return (
    e,
    startPoint,
    controlTransform,
    getControllerEventIdsInSelection,
  ) => {
    setSelectedEventIds([])

    const startTick = quantizeRound(controlTransform.getTick(startPoint.x))

    if (!getIsPlaying()) {
      setPosition(startTick)
    }

    let selection: ControlSelection | null = {
      fromTick: startTick,
      toTick: startTick,
    }
    setSelection(selection)

    observeDrag(e, {
      onMouseMove: (_e, delta) => {
        const local = Point.add(startPoint, delta)
        const endTick = quantizeRound(controlTransform.getTick(local.x))
        selection = {
          fromTick: Math.min(startTick, endTick),
          toTick: Math.max(startTick, endTick),
        }
        setSelection(selection)
      },
      onMouseUp: () => {
        setSelectedEventIds(
          selection ? getControllerEventIdsInSelection(selection) : [],
        )
        setSelection(null)
      },
    })
  }
}
