import {
  ContextMenu,
  type ContextMenuProps,
  ContextMenuHotKey as HotKey,
  MenuDivider,
  MenuItem,
} from "@signal-app/ui"
import type { FC } from "react"
import { SelectionContextItems } from "../../../../components/SelectionMenuItems"
import { Localized } from "../../../../localize/useLocalization"
import {
  useCopySelection,
  useDeleteSelection,
  useDuplicateSelection,
  usePasteSelection,
  useQuantizeSelectedNotes,
  useTransposeSelection,
} from "../../hooks/selection"
import { usePianoRoll } from "../../hooks/usePianoRoll"
import { usePianoRollVelocityDialog } from "../../hooks/usePianoRollVelocityDialog"

export const PianoSelectionContextMenu: FC<ContextMenuProps> = (props) => {
  const { selectedNoteIds, setOpenTransposeDialog, setOpenHumanizeDialog } =
    usePianoRoll()
  const { setOpen: setOpenVelocityDialog } = usePianoRollVelocityDialog()
  const isNoteSelected = selectedNoteIds.length > 0

  const copySelection = useCopySelection()
  const deleteSelection = useDeleteSelection()
  const pasteSelection = usePasteSelection()
  const duplicateSelection = useDuplicateSelection()
  const quantizeSelectedNotes = useQuantizeSelectedNotes()
  const transposeSelection = useTransposeSelection()

  const onClickCut = () => {
    copySelection()
    deleteSelection()
  }

  return (
    <ContextMenu {...props}>
      <SelectionContextItems
        disabled={!isNoteSelected}
        cut={onClickCut}
        copy={copySelection}
        paste={pasteSelection}
        remove={deleteSelection}
        duplicate={duplicateSelection}
      />
      <MenuDivider />
      <MenuItem
        onClick={() => transposeSelection(12)}
        disabled={!isNoteSelected}
      >
        <Localized name="one-octave-up" />
        <HotKey>Shift+↑</HotKey>
      </MenuItem>
      <MenuItem
        onClick={() => transposeSelection(-12)}
        disabled={!isNoteSelected}
      >
        <Localized name="one-octave-down" />
        <HotKey>Shift+↓</HotKey>
      </MenuItem>
      <MenuItem
        onClick={() => setOpenTransposeDialog(true)}
        disabled={!isNoteSelected}
      >
        <Localized name="transpose" />
        <HotKey>T</HotKey>
      </MenuItem>
      <MenuDivider />
      <MenuItem onClick={quantizeSelectedNotes} disabled={!isNoteSelected}>
        <Localized name="quantize" />
        <HotKey>Q</HotKey>
      </MenuItem>
      <MenuItem
        onClick={() => setOpenHumanizeDialog(true)}
        disabled={!isNoteSelected}
      >
        <Localized name="humanize" />
      </MenuItem>
      <MenuItem
        onClick={() => setOpenVelocityDialog(true)}
        disabled={!isNoteSelected}
      >
        <Localized name="velocity" />
      </MenuItem>
    </ContextMenu>
  )
}
