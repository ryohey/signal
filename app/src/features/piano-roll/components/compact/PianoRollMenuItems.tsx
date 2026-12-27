import { MenuItem } from "@signal-app/ui"
import type { FC } from "react"
import { Localized } from "../../../../localize/useLocalization"
import { usePasteSelection, useSelectAllNotes } from "../../hooks/selection"
import { usePianoRoll } from "../../hooks/usePianoRoll"

/** What a phone can edit without a selection. */
export const PianoRollMenuItems: FC = () => {
  const { setCompactTool } = usePianoRoll()
  const pasteSelection = usePasteSelection()
  const selectAllNotes = useSelectAllNotes()

  return (
    <>
      <MenuItem onClick={() => pasteSelection()}>
        <Localized name="paste" />
      </MenuItem>
      <MenuItem
        onClick={() => {
          setCompactTool("selection")
          selectAllNotes()
        }}
      >
        <Localized name="select-all" />
      </MenuItem>
    </>
  )
}
