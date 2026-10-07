import { useDerivedValue } from "../../../hooks/useDerivedValue"
import { useTempoEditorService } from "./useTempoEditor"

export function useTempoItems() {
  "use memo"
  const tempoEditor = useTempoEditorService()
  return useDerivedValue(tempoEditor.observeItems, tempoEditor.listItems)
}
