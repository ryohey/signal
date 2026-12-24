import type { InterpolationPoint } from "@signal-app/core"
import { Point } from "@signal-app/geometry"
import type { PointerDownHandler } from "../../../gesture/PointerDownHandler"
import { getClientPos } from "../../../helpers/mouseEvent"
import { observeDrag } from "../../../helpers/observeDrag"
import { useHistory } from "../../../hooks/useHistory"
import { usePlayer } from "../../../hooks/usePlayer"
import { useQuantizer } from "../../../hooks/useQuantizer"
import type { ControlCoordTransform } from "../entities/ControlCoordTransform"
import { useControlEditor } from "../hooks/useControlEditor"
import { useControlSelection } from "../hooks/useControlSelection"

const useUpdateValueEvents = () => {
  const { quantizeFloor, quantizeUnit } = useQuantizer()
  const controlEditor = useControlEditor()

  return (from: InterpolationPoint, to: InterpolationPoint) =>
    controlEditor.updateItemsInRange(from, to, quantizeFloor, quantizeUnit)
}

export const usePencilGesture = (): PointerDownHandler<
  [Point, ControlCoordTransform]
> => {
  const { setSelectedEventIds, setSelection } = useControlSelection()
  const controlEditor = useControlEditor()
  const { sendEvent } = usePlayer()
  const { pushHistory } = useHistory()
  const updateValueEvents = useUpdateValueEvents()

  return (e, startPoint, transform) => {
    pushHistory()

    setSelectedEventIds([])
    setSelection(null)

    const startClientPos = getClientPos(e)
    const pos = transform.fromPosition(startPoint)

    controlEditor.addItem({ tick: pos.tick, value: pos.value })
    sendEvent(controlEditor.createPreviewEvent(pos.value))

    let lastTick = pos.tick
    let lastValue = pos.value

    observeDrag(e, {
      onMouseMove: (e) => {
        const posPx = getClientPos(e)
        const deltaPx = Point.sub(posPx, startClientPos)
        const local = Point.add(startPoint, deltaPx)
        const value = Math.max(
          0,
          Math.min(transform.maxValue, transform.fromPosition(local).value),
        )
        const tick = transform.getTick(local.x)

        updateValueEvents({ tick: lastTick, value: lastValue }, { tick, value })

        lastTick = tick
        lastValue = value
      },
    })
  }
}
