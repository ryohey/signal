import { TransposeDialog } from "../../../components/TransposeDialog/TransposeDialog"
import { useArrangeTransposeSelection } from "../hooks/arrangeView"
import { useArrangeView } from "../hooks/useArrangeView"

export const ArrangeTransposeDialog = () => {
  "use memo"
  const { openTransposeDialog, setOpenTransposeDialog } = useArrangeView()
  const arrangeTransposeSelection = useArrangeTransposeSelection()

  const onClose = () => setOpenTransposeDialog(false)

  const onClickOK = (value: number) => {
    arrangeTransposeSelection(value)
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
