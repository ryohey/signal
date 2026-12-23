import { ValueEventType } from "@signal-app/control-editor"
import { useUpdateControlEventsValue } from "../../hooks/control"
import { useControlPane } from "../../hooks/useControlPane"
import { useControlSelection } from "../../hooks/useControlSelection"
import { ControlName } from "../ControlName"
import { ControlValueDialog } from "./ControlValueDialog"

export const ControlEventValueDialog = ({ type }: { type: ValueEventType }) => {
  const { valueDialog, setValueDialog } = useControlPane()
  const { selectedEventIds } = useControlSelection()
  const updateControlEventsValue = useUpdateControlEventsValue()

  const onClose = () => setValueDialog(null)

  const onClickOK = (value: number) => {
    updateControlEventsValue(selectedEventIds, value)
    setValueDialog(null)
  }

  const { min, max } = ValueEventType.getDisplayValueRange(type)

  return (
    <ControlValueDialog
      open={valueDialog !== null}
      title={<ControlName mode={type} />}
      value={valueDialog?.initialValue ?? 0}
      minValue={min}
      maxValue={max}
      onClickOK={onClickOK}
      onClose={onClose}
    />
  )
}
