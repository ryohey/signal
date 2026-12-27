import type { FC } from "react"
import { CompactQuantizeSelector } from "../../../components/Compact/CompactQuantizeSelector"
import { CompactTools } from "../../../components/Compact/CompactTools"
import { PasteMenuItems } from "../../../components/Compact/PasteMenuItems"
import { SelectionBar } from "../../../components/Compact/SelectionBar"
import { ToolButtons } from "../../../components/Compact/ToolButtons"
import { CompactMenuPortal } from "../../../components/Navigation/EditMenuPortal"
import {
  useArrangeCopySelection,
  useArrangeCutSelection,
  useArrangeDeleteSelection,
  useArrangeDuplicateSelection,
  useArrangePasteSelection,
  useArrangeSelectAll,
} from "../hooks/arrangeView"
import { useArrangeHasSelectedEvents } from "../hooks/useArrangeHasSelectedEvents"
import { useArrangeSelectedEventsMenuItems } from "../hooks/useArrangeSelectedEventsMenuItems"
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
  const { compactTool } = useArrangeView()
  const hasSelectedEvents = useArrangeHasSelectedEvents()
  const menuItems = useArrangeSelectedEventsMenuItems()
  const cutSelection = useArrangeCutSelection()
  const copySelection = useArrangeCopySelection()
  const pasteSelection = useArrangePasteSelection()
  const deleteSelection = useArrangeDeleteSelection()
  const duplicateSelection = useArrangeDuplicateSelection()

  if (compactTool !== "selection") {
    return null
  }

  return (
    <SelectionBar
      hasSelection={hasSelectedEvents}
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
