import type { HumanizeRange } from "@signal-app/core"
import { HumanizeDialog } from "../../../components/HumanizeDialog/HumanizeDialog"
import { useArrangeHumanizeSelection } from "../hooks/arrangeView"
import { useArrangeView } from "../hooks/useArrangeView"

export const ArrangeHumanizeDialog = () => {
  const { openHumanizeDialog, setOpenHumanizeDialog } = useArrangeView()
  const humanize = useArrangeHumanizeSelection()

  const onClose = () => setOpenHumanizeDialog(false)

  const onClickOK = (range: HumanizeRange) => {
    humanize(range)
    setOpenHumanizeDialog(false)
  }

  return (
    <HumanizeDialog
      open={openHumanizeDialog}
      onClose={onClose}
      onClickOK={onClickOK}
    />
  )
}
