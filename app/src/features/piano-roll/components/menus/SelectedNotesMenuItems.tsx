import { MenuHotKey as HotKey, MenuDivider, MenuItem } from "@signal-app/ui"
import type { FC } from "react"
import { Localized } from "../../../../localize/useLocalization"
import {
  useQuantizeSelectedNotes,
  useTransposeSelection,
} from "../../hooks/selection"
import { usePianoRoll } from "../../hooks/usePianoRoll"
import { usePianoRollVelocityDialog } from "../../hooks/usePianoRollVelocityDialog"

/** What changes the selected notes, apart from the clipboard. */
export const SelectedNotesMenuItems: FC = () => {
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
