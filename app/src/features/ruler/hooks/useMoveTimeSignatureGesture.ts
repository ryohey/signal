import type { PointerEvent } from "react"
import { observeDrag } from "../../../helpers/observeDrag"
import { useHistory } from "../../../hooks/useHistory"
import { useTickScroll } from "../../../hooks/useTickScroll"
import { useRulerEditor } from "./useRulerEditor"
import type { RulerTimeSignature } from "./useTimeSignatures"

export const useMoveTimeSignatureGesture = ({
  selectTimeSignature,
}: {
  selectTimeSignature: (id: number) => void
}) => {
  const { transform } = useTickScroll()
  const { moveTimeSignature } = useRulerEditor()
  const { pushHistory } = useHistory()

  return (e: PointerEvent, { id, tick }: RulerTimeSignature) => {
    let isStarted = false

    observeDrag(e.nativeEvent, {
      onMouseMove: (_e, delta) => {
        if (!isStarted) {
          isStarted = true
          pushHistory()
          // A finger that drags does not select it by clicking
          selectTimeSignature(id)
        }
        moveTimeSignature(id, tick + transform.getTick(delta.x), tick)
      },
    })
  }
}
