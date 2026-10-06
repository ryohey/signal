import { TransposeDialog } from "../../../../components/TransposeDialog/TransposeDialog"
import { useTransposeSelection } from "../../hooks/selection"
import { usePianoRoll } from "../../hooks/usePianoRoll"

export const PianoRollTransposeDialog = () => {
  "use memo"
  const { openTransposeDialog, setOpenTransposeDialog } = usePianoRoll()
  const transposeSelection = useTransposeSelection()

  const onClose = () => setOpenTransposeDialog(false)

  const onClickOK = (value: number) => {
    transposeSelection(value)
    setOpenTransposeDialog(false)
  }

  return (
    <TransposeDialog
      open={openTransposeDialog}
      onClose={onClose}
      onClickOK={onClickOK}
    />
  )
}
