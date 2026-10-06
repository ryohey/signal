import type { BatchUpdateOperation } from "@signal-app/core"
import { VelocityDialog } from "../../../components/VelocityDialog/VelocityDialog"
import { usePianoRoll } from "../../piano-roll/hooks/usePianoRoll"
import { useArrangeBatchUpdateSelectedNotesVelocity } from "../hooks/arrangeView"
import { useArrangeView } from "../hooks/useArrangeView"

export const ArrangeVelocityDialog = () => {
  "use memo"
  const { newNoteVelocity } = usePianoRoll()
  const { openVelocityDialog, setOpenVelocityDialog } = useArrangeView()
  const arrangeBatchUpdateSelectedNotesVelocity =
    useArrangeBatchUpdateSelectedNotesVelocity()

  const onClose = () => setOpenVelocityDialog(false)

  const onClickOK = (
    value: number,
    operationType: BatchUpdateOperation["type"],
  ) => {
    arrangeBatchUpdateSelectedNotesVelocity({
      type: operationType,
      value,
    })
    setOpenVelocityDialog(false)
  }

  return (
    <VelocityDialog
      open={openVelocityDialog}
      value={newNoteVelocity}
      onClickOK={onClickOK}
      onClose={onClose}
    />
  )
}
