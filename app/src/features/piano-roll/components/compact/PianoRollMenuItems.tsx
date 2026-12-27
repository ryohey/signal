import type { FC } from "react"
import { PasteMenuItems } from "../../../../components/Compact/PasteMenuItems"
import { CompactMenuPortal } from "../../../../components/Navigation/EditMenuPortal"
import { usePasteSelection, useSelectAllNotes } from "../../hooks/selection"
import { usePianoRoll } from "../../hooks/usePianoRoll"

export const PianoRollMenuItems: FC = () => {
  const { setCompactTool } = usePianoRoll()
  const pasteSelection = usePasteSelection()
  const selectAllNotes = useSelectAllNotes()

  return (
    <CompactMenuPortal>
      <PasteMenuItems
        onPaste={() => pasteSelection()}
        onSelectAll={() => {
          setCompactTool("selection")
          selectAllNotes()
        }}
      />
    </CompactMenuPortal>
  )
}
