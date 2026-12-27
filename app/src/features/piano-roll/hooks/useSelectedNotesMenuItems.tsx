import { MenuHotKey as HotKey, MenuDivider, MenuItem } from "@signal-app/ui"
import type { ReactNode } from "react"
import { Localized } from "../../../localize/useLocalization"
import { useQuantizeSelectedNotes, useTransposeSelection } from "./selection"
import { usePianoRoll } from "./usePianoRoll"
import { usePianoRollVelocityDialog } from "./usePianoRollVelocityDialog"

/**
 * Menu items that change the selected notes, apart from the clipboard.
 * This is a hook and not a component, because the Edit menu shows the items
 * outside of the editor, where a component would miss its contexts.
 */
export const useSelectedNotesMenuItems = (): ReactNode => {
  const { selectedNoteIds, setOpenTransposeDialog, setOpenHumanizeDialog } =
    usePianoRoll()
  const { setOpen: setOpenVelocityDialog } = usePianoRollVelocityDialog()
  const quantizeSelectedNotes = useQuantizeSelectedNotes()
  const transposeSelection = useTransposeSelection()
  const anySelectedNotes = selectedNoteIds.length > 0

  return (
    <>
      <MenuItem
        onClick={() => transposeSelection(12)}
        disabled={!anySelectedNotes}
      >
        <Localized name="one-octave-up" />
        <HotKey>Shift+↑</HotKey>
      </MenuItem>

      <MenuItem
        onClick={() => transposeSelection(-12)}
        disabled={!anySelectedNotes}
      >
        <Localized name="one-octave-down" />
        <HotKey>Shift+↓</HotKey>
      </MenuItem>

      <MenuItem
        onClick={() => setOpenTransposeDialog(true)}
        disabled={!anySelectedNotes}
      >
        <Localized name="transpose" />
        <HotKey>T</HotKey>
      </MenuItem>

      <MenuDivider />

      <MenuItem onClick={quantizeSelectedNotes} disabled={!anySelectedNotes}>
        <Localized name="quantize" />
        <HotKey>Q</HotKey>
      </MenuItem>

      <MenuItem
        onClick={() => setOpenHumanizeDialog(true)}
        disabled={!anySelectedNotes}
      >
        <Localized name="humanize" />
      </MenuItem>

      <MenuItem
        onClick={() => setOpenVelocityDialog(true)}
        disabled={!anySelectedNotes}
      >
        <Localized name="velocity" />
      </MenuItem>
    </>
  )
}
