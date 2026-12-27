import type { FC } from "react"
import { SelectionBar } from "../../../../components/Compact/SelectionBar"
import {
  useCopySelection,
  useCutSelection,
  useDeleteSelection,
  useDuplicateSelection,
  usePasteSelection,
} from "../../hooks/selection"
import { usePianoRoll } from "../../hooks/usePianoRoll"
import { useSelectedNotesMenuItems } from "../../hooks/useSelectedNotesMenuItems"

export const PianoRollSelectionBar: FC = () => {
  const { compactTool, selectedNoteIds } = usePianoRoll()
  const cutSelection = useCutSelection()
  const copySelection = useCopySelection()
  const pasteSelection = usePasteSelection()
  const duplicateSelection = useDuplicateSelection()
  const deleteSelection = useDeleteSelection()
  const menuItems = useSelectedNotesMenuItems()

  // The other tools select the note they edit, which is not a choice
  if (compactTool !== "selection") {
    return null
  }

  return (
    <SelectionBar
      hasSelection={selectedNoteIds.length > 0}
      onCut={cutSelection}
      onCopy={copySelection}
      onPaste={() => pasteSelection()}
      onDuplicate={duplicateSelection}
      onDelete={deleteSelection}
    >
      {menuItems}
    </SelectionBar>
  )
}
