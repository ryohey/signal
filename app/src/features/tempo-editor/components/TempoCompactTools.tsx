import type { FC } from "react"
import { CompactQuantizeSelector } from "../../../components/Compact/CompactQuantizeSelector"
import { CompactTools } from "../../../components/Compact/CompactTools"
import { PasteMenuItems } from "../../../components/Compact/PasteMenuItems"
import { SelectionBar } from "../../../components/Compact/SelectionBar"
import { ToolButtons } from "../../../components/Compact/ToolButtons"
import { CompactMenuPortal } from "../../../components/Navigation/EditMenuPortal"
import {
  useCopyTempoSelection,
  useCutTempoSelection,
  useDeleteTempoSelection,
  useDuplicateTempoSelection,
  usePasteTempoSelection,
  useSelectAllTempoEvents,
} from "../hooks/tempo"
import { useTempoEditor } from "../hooks/useTempoEditor"

/** The tools of the tempo screen on a phone. */
export const TempoCompactTools: FC = () => {
  const { compactTool, chooseCompactTool } = useTempoEditor()
  const pasteSelection = usePasteTempoSelection()
  const selectAll = useSelectAllTempoEvents()

  return (
    <>
      <CompactTools>
        <ToolButtons
          tools={["hand", "pencil", "selection"]}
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

export const TempoSelectionBar: FC = () => {
  const { selectedEventIds, compactTool } = useTempoEditor()
  const cutSelection = useCutTempoSelection()
  const copySelection = useCopyTempoSelection()
  const pasteSelection = usePasteTempoSelection()
  const deleteSelection = useDeleteTempoSelection()
  const duplicateSelection = useDuplicateTempoSelection()

  if (compactTool !== "selection") {
    return null
  }

  return (
    <SelectionBar
      hasSelection={selectedEventIds.length > 0}
      onCut={cutSelection}
      onCopy={copySelection}
      onPaste={() => pasteSelection()}
      onDuplicate={duplicateSelection}
      onDelete={deleteSelection}
    />
  )
}
