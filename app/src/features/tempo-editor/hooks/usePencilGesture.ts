import { Point } from "@signal-app/geometry"
import type { PointerDownHandler } from "../../../gesture/PointerDownHandler"
import { getClientPos } from "../../../helpers/mouseEvent"
import { observeDrag } from "../../../helpers/observeDrag"
import { useHistory } from "../../../hooks/useHistory"
import { useQuantizer } from "../../../hooks/useQuantizer"
import type { TempoCoordTransform } from "../entities/TempoCoordTransform"
import { useTempoEditorService } from "./useTempoEditor"

const useUpdateTempoEventsInRange = () => {
  const { quantizeFloor, quantizeUnit } = useQuantizer()
  const tempoEditor = useTempoEditorService()

  return (
    from: { tick: number; bpm: number },
    to: { tick: number; bpm: number },
  ) => tempoEditor.updateItemsInRange(from, to, quantizeFloor, quantizeUnit)
}

export const usePencilGesture = (): PointerDownHandler<
  [Point, TempoCoordTransform]
> => {
  const { pushHistory } = useHistory()
  const { quantizeRound } = useQuantizer()
  const tempoEditor = useTempoEditorService()
  const updateTempoEventsInRange = useUpdateTempoEventsInRange()

  return (e, startPoint, transform) => {
    pushHistory()

    const startClientPos = getClientPos(e)
    const pos = transform.fromPosition(startPoint)
    tempoEditor.createOrUpdateItem(quantizeRound(pos.tick), pos.bpm)

    let lastTick = pos.tick
    let lastValue = pos.bpm

    observeDrag(e, {
      onMouseMove: (e) => {
        const posPx = getClientPos(e)
        const deltaPx = Point.sub(posPx, startClientPos)
        const local = Point.add(startPoint, deltaPx)
        const value = Math.max(
          0,
          Math.min(transform.maxBPM, transform.fromPosition(local).bpm),
        )
        const tick = transform.getTick(local.x)
        updateTempoEventsInRange(
          { tick: lastTick, bpm: lastValue },
          { tick, bpm: value },
        )

        lastTick = tick
        lastValue = value
      },
    })
  }
}
