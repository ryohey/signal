import { Point } from "@signal-app/geometry"
import { usePianoRoll } from "../../../features/piano-roll/hooks/usePianoRoll"
import type { PointerDownHandler } from "../../../gesture/PointerDownHandler"
import { getClientPos, getOffsetPos } from "../../../helpers/mouseEvent"
import { observeDrag } from "../../../helpers/observeDrag"
import { useHistory } from "../../../hooks/useHistory"
import { useTickScroll } from "../../../hooks/useTickScroll"
import type { VelocityTransform } from "../entities/VelocityTransform"
import { useVelocityEditor } from "../hooks/useVelocityEditor"

export const useVelocityPaintGesture = (
  velocityTransform: VelocityTransform,
): PointerDownHandler<[], React.PointerEvent> => {
  const { transform } = useTickScroll()
  const { scrollLeft } = useTickScroll()
  const { selectedNoteIds } = usePianoRoll()
  const velocityEditor = useVelocityEditor()
  const { pushHistory } = useHistory()

  return (ev: React.PointerEvent) => {
    const e = ev.nativeEvent
    const offset = getOffsetPos(e)
    const startPoint = Point.add(offset, { x: scrollLeft, y: 0 })
    const startY = getClientPos(e).y - offset.y

    const calcValue = (e: PointerEvent) => {
      const offsetY = getClientPos(e).y - startY
      return velocityTransform.getVelocity(offsetY)
    }

    let lastTick = transform.getTick(startPoint.x)
    let lastValue = calcValue(e)
    let isChanged = false

    observeDrag(e, {
      onMouseMove: (e, delta) => {
        const local = Point.add(startPoint, delta)
        const tick = transform.getTick(local.x)
        const value = calcValue(e)

        // The whole drag is one step for undo
        if (!isChanged) {
          isChanged = true
          pushHistory()
        }
        velocityEditor.updateVelocityInRange(
          selectedNoteIds,
          lastTick,
          lastValue,
          tick,
          value,
        )
        lastTick = tick
        lastValue = value
      },
    })
  }
}
