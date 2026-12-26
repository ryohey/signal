import {
  ContextMenu,
  type ContextMenuProps,
  ContextMenuHotKey as HotKey,
  MenuDivider,
  MenuItem,
} from "@signal-app/ui"
import type { FC } from "react"
import { envString } from "../../../../localize/envString"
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

  const onClickCopy = () => {
    copySelection()
  }

  const onClickPaste = () => {
    pasteSelection()
  }

  const onClickDuplicate = () => {
    duplicateSelection()
  }

  const onClickDelete = () => {
    deleteSelection()
  }

  const onClickOctaveUp = () => {
    transposeSelection(12)
  }

  const onClickOctaveDown = () => {
    transposeSelection(-12)
  }

  const onClickQuantize = () => {
    quantizeSelectedNotes()
  }

  const onClickTranspose = () => {
    setOpenTransposeDialog(true)
  }

  const onClickHumanize = () => {
    setOpenHumanizeDialog(true)
  }

  const onClickVelocity = () => {
    setOpenVelocityDialog(true)
  }

  return (
    <ContextMenu {...props}>
      <MenuItem onClick={onClickCut} disabled={!isNoteSelected}>
        <Localized name="cut" />
        <HotKey>{envString.cmdOrCtrl}+X</HotKey>
      </MenuItem>
      <MenuItem onClick={onClickCopy} disabled={!isNoteSelected}>
        <Localized name="copy" />
        <HotKey>{envString.cmdOrCtrl}+C</HotKey>
      </MenuItem>
      <MenuItem onClick={onClickPaste}>
        <Localized name="paste" />
        <HotKey>{envString.cmdOrCtrl}+V</HotKey>
      </MenuItem>
      <MenuItem onClick={onClickDuplicate} disabled={!isNoteSelected}>
        <Localized name="duplicate" />
        <HotKey>{envString.cmdOrCtrl}+D</HotKey>
      </MenuItem>
      <MenuItem onClick={onClickDelete} disabled={!isNoteSelected}>
        <Localized name="delete" />
        <HotKey>Del</HotKey>
      </MenuItem>
      <MenuDivider />
      <MenuItem onClick={onClickOctaveUp} disabled={!isNoteSelected}>
        <Localized name="one-octave-up" />
        <HotKey>Shift+↑</HotKey>
      </MenuItem>
      <MenuItem onClick={onClickOctaveDown} disabled={!isNoteSelected}>
        <Localized name="one-octave-down" />
        <HotKey>Shift+↓</HotKey>
      </MenuItem>
      <MenuItem onClick={onClickTranspose} disabled={!isNoteSelected}>
        <Localized name="transpose" />
        <HotKey>T</HotKey>
      </MenuItem>
      <MenuDivider />
      <MenuItem onClick={onClickQuantize} disabled={!isNoteSelected}>
        <Localized name="quantize" />
        <HotKey>Q</HotKey>
      </MenuItem>
      <MenuItem onClick={onClickHumanize} disabled={!isNoteSelected}>
        <Localized name="humanize" />
      </MenuItem>
      <MenuItem onClick={onClickVelocity} disabled={!isNoteSelected}>
        <Localized name="velocity" />
      </MenuItem>
    </ContextMenu>
  )
}
