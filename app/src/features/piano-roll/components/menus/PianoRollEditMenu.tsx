import { MenuHotKey as HotKey, MenuDivider, MenuItem } from "@signal-app/ui"
import type { FC } from "react"
import { EditMenuPortal } from "../../../../components/Navigation/EditMenuPortal"
import { SelectionEditItems } from "../../../../components/SelectionMenuItems"
import { Localized } from "../../../../localize/useLocalization"
import {
  useCopySelection,
  useDeleteSelection,
  useDuplicateSelection,
  usePasteSelection,
  useQuantizeSelectedNotes,
  useSelectAllNotes,
  useSelectNextNote,
  useSelectPreviousNote,
  useTransposeSelection,
} from "../../hooks/selection"
import { usePianoRoll } from "../../hooks/usePianoRoll"
import { usePianoRollVelocityDialog } from "../../hooks/usePianoRollVelocityDialog"

export const PianoRollEditMenu: FC = () => {
  const { selectedNoteIds, setOpenTransposeDialog, setOpenHumanizeDialog } =
    usePianoRoll()
  const { setOpen: setOpenVelocityDialog } = usePianoRollVelocityDialog()
  const copySelection = useCopySelection()
  const pasteSelection = usePasteSelection()
  const deleteSelection = useDeleteSelection()
  const duplicateSelection = useDuplicateSelection()
  const selectAllNotes = useSelectAllNotes()
  const selectNextNote = useSelectNextNote()
  const selectPreviousNote = useSelectPreviousNote()
  const quantizeSelectedNotes = useQuantizeSelectedNotes()
  const transposeSelection = useTransposeSelection()
  const anySelectedNotes = selectedNoteIds.length > 0

  const onClickCut = async () => {
    await copySelection()
    deleteSelection()
  }

  return (
    <EditMenuPortal>
      <SelectionEditItems
        disabled={!anySelectedNotes}
        cut={onClickCut}
        copy={copySelection}
        paste={pasteSelection}
        remove={deleteSelection}
        duplicate={duplicateSelection}
        selectAll={selectAllNotes}
      />

      <MenuItem onClick={selectNextNote} disabled={!anySelectedNotes}>
        <Localized name="select-next" />
        <HotKey>→</HotKey>
      </MenuItem>

      <MenuItem onClick={selectPreviousNote} disabled={!anySelectedNotes}>
        <Localized name="select-previous" />
        <HotKey>←</HotKey>
      </MenuItem>

      <MenuDivider />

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
    </EditMenuPortal>
  )
}
