import { useHistory } from "../../../hooks/useHistory"
import { useTempoEditorService } from "./useTempoEditor"

export const useChangeTempo = () => {
  const tempoEditor = useTempoEditorService()
  const { pushHistory } = useHistory()
  return (id: number, bpm: number) => {
    pushHistory()
    tempoEditor.setBpm(id, bpm)
  }
}
