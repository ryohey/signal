import type { BatchUpdateOperation } from "@signal-app/core"
import { VelocityDialog } from "../../../../components/VelocityDialog/VelocityDialog"
import { usePianoRoll } from "../../hooks/usePianoRoll"
import {
  useBatchUpdateSelectedNotesVelocity,
  usePianoRollVelocityDialog,
} from "../../hooks/usePianoRollVelocityDialog"

export const PianoRollVelocityDialog = () => {
  const { newNoteVelocity } = usePianoRoll()
  const { open, setOpen } = usePianoRollVelocityDialog()
  const updateVelocity = useBatchUpdateSelectedNotesVelocity()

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
      open={open}
      value={newNoteVelocity}
      onClickOK={onClickOK}
      onClose={onClose}
    />
  )
}
