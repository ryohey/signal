import type { FC } from "react"
import { SelectionBar } from "../../../../components/Compact/SelectionBar"
import {
  useCopySelection,
  useDeleteSelection,
  useDuplicateSelection,
} from "../../hooks/selection"
import { usePianoRoll } from "../../hooks/usePianoRoll"
import { usePianoRollVelocityDialog } from "../../hooks/usePianoRollVelocityDialog"

export const PianoRollSelectionBar: FC = () => {
  const { compactTool, selection, selectedNoteIds } = usePianoRoll()
  const { setOpen: setOpenVelocityDialog } = usePianoRollVelocityDialog()
  const deleteSelection = useDeleteSelection()
  const copySelection = useCopySelection()
  const duplicateSelection = useDuplicateSelection()

  const hasNotes = selectedNoteIds.length > 0

  // The other tools select the note they edit, which is not a choice
  if (compactTool !== "selection" || (selection === null && !hasNotes)) {
    return null
  }

  return (
    <SelectionBar
      hasNotes={hasNotes}
      onDelete={deleteSelection}
      onCopy={copySelection}
      onDuplicate={duplicateSelection}
      onVelocity={() => setOpenVelocityDialog(true)}
    />
  )
}
