import { useHistory } from "../../../hooks/useHistory"
import { useTempoEditorService } from "./useTempoEditor"

export const useChangeTempo = () => {
  "use memo"
  const tempoEditor = useTempoEditorService()
  const { pushHistory } = useHistory()
  return (id: number, bpm: number) => {
    pushHistory()
    tempoEditor.setBpm(id, bpm)
  }
}
