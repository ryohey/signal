import type { BatchUpdateOperation } from "@signal-app/core"
import { VelocityDialog } from "../../../../components/VelocityDialog/VelocityDialog"
import { usePianoRoll } from "../../hooks/usePianoRoll"
import { usePianoRollVelocityDialog } from "../../hooks/usePianoRollVelocityDialog"

export const PianoRollVelocityDialog = () => {
  "use memo"
  const { newNoteVelocity } = usePianoRoll()
  const { isOpen, setOpen, updateVelocity } = usePianoRollVelocityDialog()

  const onClose = () => setOpen(false)

  const onClickOK = (
    value: number,
    operationType: BatchUpdateOperation["type"],
  ) => {
    updateVelocity({
      type: operationType,
      value,
    })
    setOpen(false)
  }

  return (
    <VelocityDialog
      open={isOpen}
      value={newNoteVelocity}
      onClickOK={onClickOK}
      onClose={onClose}
    />
  )
}
