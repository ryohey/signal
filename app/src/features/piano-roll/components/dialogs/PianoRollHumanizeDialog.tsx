import type { HumanizeRange } from "@signal-app/core"
import { HumanizeDialog } from "../../../../components/HumanizeDialog/HumanizeDialog"
import { useHumanizeSelectedNotes } from "../../hooks/selection"
import { usePianoRoll } from "../../hooks/usePianoRoll"

export const PianoRollHumanizeDialog = () => {
  const { openHumanizeDialog, setOpenHumanizeDialog } = usePianoRoll()
  const humanize = useHumanizeSelectedNotes()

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
