import { useDerivedValue } from "../../../hooks/useDerivedValue"
import { useTickScroll } from "../../../hooks/useTickScroll"
import { useControlEditor } from "./useControlEditor"

export function useControlValueEvents() {
  "use memo"
  const { tickRange } = useTickScroll()
  const controlEditor = useControlEditor()

  return useDerivedValue(controlEditor.observeItems, () =>
    controlEditor.getItemsInRangeWithPrevious(tickRange),
  )
}
