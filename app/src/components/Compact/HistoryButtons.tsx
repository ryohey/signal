import { TouchButton } from "@signal-app/ui"
import RedoIcon from "mdi-react/RedoIcon"
import UndoIcon from "mdi-react/UndoIcon"
import type { FC } from "react"
import { useHasRedo, useHasUndo, useHistory } from "../../hooks/useHistory"

export const HistoryButtons: FC = () => {
  const { undo, redo } = useHistory()
  const hasUndo = useHasUndo()
  const hasRedo = useHasRedo()
  return (
    <>
      <TouchButton
        data-toolbar-action="undo"
        disabled={!hasUndo}
        onClick={undo}
      >
        <UndoIcon />
      </TouchButton>
      <TouchButton
        data-toolbar-action="redo"
        disabled={!hasRedo}
        onClick={redo}
      >
        <RedoIcon />
      </TouchButton>
    </>
  )
}
