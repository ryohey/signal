import type { InterpolationPoint } from "@signal-app/core"
import { Point } from "@signal-app/geometry"
import { type AnyChannelEvent, MIDIControlEvents } from "midifile-ts"
import type { PointerDownHandler } from "../../../gesture/PointerDownHandler"
import { getClientPos } from "../../../helpers/mouseEvent"
import { observeDrag } from "../../../helpers/observeDrag"
import { useHistory } from "../../../hooks/useHistory"
import { usePlayer } from "../../../hooks/usePlayer"
import { useQuantizer } from "../../../hooks/useQuantizer"
import type { ControlCoordTransform } from "../entities/ControlCoordTransform"
import { useControlEditor } from "../hooks/useControlEditor"
import { useControlSelection } from "../hooks/useControlSelection"

const isHoldPedalEvent = (e: AnyChannelEvent) =>
  e.subtype === "controller" && e.controllerType === MIDIControlEvents.SUSTAIN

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
  const { sendEvent, getIsPlaying } = usePlayer()
  const { pushHistory } = useHistory()
  const updateValueEvents = useUpdateValueEvents()

  return (e, startPoint, transform) => {
    pushHistory()

    setSelectedEventIds([])
    setSelection(null)

    const startClientPos = getClientPos(e)
    const pos = transform.fromPosition(startPoint)

    controlEditor.addItem({ tick: pos.tick, value: pos.value })
    const previewEvent = controlEditor.createPreviewEvent(pos.value)
    // While stopped, a pressed pedal would hold every note that is previewed
    if (getIsPlaying() || !isHoldPedalEvent(previewEvent)) {
      sendEvent(previewEvent)
    }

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
