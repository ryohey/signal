import { useDerivedValue } from "../../../hooks/useDerivedValue"
import { useTickScroll } from "../../../hooks/useTickScroll"
import { useVelocityEditor } from "./useVelocityEditor"

export function useVelocityItems() {
  "use memo"
  const { tickRange } = useTickScroll()
  const velocityEditor = useVelocityEditor()

  return useDerivedValue(velocityEditor.observeItems, () =>
    velocityEditor.getNotesInRange(tickRange),
  )
}
