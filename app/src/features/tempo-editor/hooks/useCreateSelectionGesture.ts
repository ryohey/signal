import { Range } from "@signal-app/core"
import { Point } from "@signal-app/geometry"
import type { PointerDownHandler } from "../../../gesture/PointerDownHandler"
import { useScrollingDrag } from "../../../hooks/useScrollingDrag"
import type { TempoCoordTransform } from "../entities/TempoCoordTransform"
import { useTempoEditor, useTempoEditorService } from "./useTempoEditor"

export const useCreateSelectionGesture = (): PointerDownHandler<
  [Point, TempoCoordTransform]
> => {
  const { setSelectedEventIds, setSelection } = useTempoEditor()
  const tempoEditor = useTempoEditorService()
  const observeDrag = useScrollingDrag()

  return (e, startPoint, transform) => {
    const start = transform.fromPosition(startPoint)

    setSelectedEventIds([])

    let selection = {
      fromTick: start.tick,
      toTick: start.tick,
    }
    setSelection(selection)

    observeDrag(e, {
      onMouseMove: (_e, delta) => {
        const local = Point.add(startPoint, delta)
        const end = transform.fromPosition(local)
        selection = {
          fromTick: Math.min(start.tick, end.tick),
          toTick: Math.max(start.tick, end.tick),
        }
        setSelection(selection)
      },
      onMouseUp: () => {
        if (selection === null) {
          return
        }
        const range = Range.create(selection.fromTick, selection.toTick)
        setSelectedEventIds(tempoEditor.getEventIdsInRange(range))
        setSelection(null)
      },
    })
  }
}
