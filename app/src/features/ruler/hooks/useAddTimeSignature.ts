import { useHistory } from "../../../hooks/useHistory"
import { useRulerEditor } from "./useRulerEditor"

export const useAddTimeSignature = () => {
  "use memo"
  const { pushHistory } = useHistory()
  const { getMeasureStartTick, hasTimeSignatureAt, addTimeSignature } =
    useRulerEditor()

  return (tick: number, numerator: number, denominator: number) => {
    // prevent duplication
    if (hasTimeSignatureAt(getMeasureStartTick(tick))) {
      return
    }

    pushHistory()
    addTimeSignature(tick, numerator, denominator)
  }
}
