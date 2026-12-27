import type { FC } from "react"
import { CompactQuantizeSelector } from "../../../components/Compact/CompactQuantizeSelector"
import { CompactTools } from "../../../components/Compact/CompactTools"
import { PasteMenuItems } from "../../../components/Compact/PasteMenuItems"
import { SelectionBar } from "../../../components/Compact/SelectionBar"
import { ToolButtons } from "../../../components/Compact/ToolButtons"
import { CompactMenuPortal } from "../../../components/Navigation/EditMenuPortal"
import {
  useArrangeCopySelection,
  useArrangeDeleteSelection,
  useArrangeDuplicateSelection,
  useArrangePasteSelection,
  useArrangeSelectAll,
} from "../hooks/arrangeView"
import { useArrangeHasSelectedEvents } from "../hooks/useArrangeHasSelectedEvents"
import { useArrangeView } from "../hooks/useArrangeView"

/** The tools of the arrange view on a phone. */
export const ArrangeCompactTools: FC = () => {
  const { compactTool, chooseCompactTool } = useArrangeView()
  const pasteSelection = useArrangePasteSelection()
  const selectAll = useArrangeSelectAll()

  return (
    <>
      <CompactTools>
        <ToolButtons
          tools={["hand", "selection"]}
          value={compactTool}
          onSelect={chooseCompactTool}
        />
        <CompactQuantizeSelector />
      </CompactTools>
      <CompactMenuPortal>
        <PasteMenuItems
          onPaste={() => pasteSelection()}
          onSelectAll={() => {
            chooseCompactTool("selection")
            selectAll()
          }}
        />
      </CompactMenuPortal>
    </>
  )
}

export const ArrangeSelectionBar: FC = () => {
  const { selection, compactTool, setOpenVelocityDialog } = useArrangeView()
  const hasSelectedEvents = useArrangeHasSelectedEvents()
  const deleteSelection = useArrangeDeleteSelection()
  const copySelection = useArrangeCopySelection()
  const duplicateSelection = useArrangeDuplicateSelection()

  if (compactTool !== "selection" || selection === null) {
    return null
  }

  return (
    <SelectionBar
      isEmpty={!hasSelectedEvents}
      onDelete={deleteSelection}
      onCopy={copySelection}
      onDuplicate={duplicateSelection}
      onVelocity={() => setOpenVelocityDialog(true)}
    />
  )
}
