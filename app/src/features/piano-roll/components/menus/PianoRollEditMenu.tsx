import { MenuHotKey as HotKey, MenuDivider, MenuItem } from "@signal-app/ui"
import type { FC } from "react"
import { EditMenuPortal } from "../../../../components/Navigation/EditMenuPortal"
import { envString } from "../../../../localize/envString"
import { Localized } from "../../../../localize/useLocalization"
import {
  useCopySelection,
  useDeleteSelection,
  useDuplicateSelection,
  usePasteSelection,
  useSelectAllNotes,
  useSelectNextNote,
  useSelectPreviousNote,
} from "../../hooks/selection"
import { usePianoRoll } from "../../hooks/usePianoRoll"
import { useSelectedNotesMenuItems } from "../../hooks/useSelectedNotesMenuItems"

export const PianoRollEditMenu: FC = () => {
  const { selectedNoteIds } = usePianoRoll()
  const copySelection = useCopySelection()
  const pasteSelection = usePasteSelection()
  const deleteSelection = useDeleteSelection()
  const duplicateSelection = useDuplicateSelection()
  const selectAllNotes = useSelectAllNotes()
  const selectNextNote = useSelectNextNote()
  const selectPreviousNote = useSelectPreviousNote()
  const selectedNotesMenuItems = useSelectedNotesMenuItems()
  const anySelectedNotes = selectedNoteIds.length > 0

  const onClickCut = async () => {
    await copySelection()
    deleteSelection()
  }

  const onClickCopy = async () => {
    await copySelection()
  }

  const onClickPaste = async () => {
    await pasteSelection()
  }

  const onClickDelete = () => {
    deleteSelection()
  }

  const onClickSelectAll = () => {
    selectAllNotes()
  }

  const onClickDuplicate = () => {
    duplicateSelection()
  }

  const onClickSelectNextNote = () => {
    selectNextNote()
  }

  const onClickSelectPreviousNote = () => {
    selectPreviousNote()
  }

  return (
    <EditMenuPortal>
      <MenuDivider />

      <MenuItem onClick={onClickCut} disabled={!anySelectedNotes}>
        <Localized name="cut" />
        <HotKey>{envString.cmdOrCtrl}+X</HotKey>
      </MenuItem>

      <MenuItem onClick={onClickCopy} disabled={!anySelectedNotes}>
        <Localized name="copy" />
        <HotKey>{envString.cmdOrCtrl}+C</HotKey>
      </MenuItem>

      <MenuItem onClick={onClickPaste}>
        <Localized name="paste" />
        <HotKey>{envString.cmdOrCtrl}+V</HotKey>
      </MenuItem>

      <MenuItem onClick={onClickDelete} disabled={!anySelectedNotes}>
        <Localized name="delete" />
        <HotKey>Delete</HotKey>
      </MenuItem>

      <MenuItem onClick={onClickDuplicate} disabled={!anySelectedNotes}>
        <Localized name="duplicate" />
        <HotKey>{envString.cmdOrCtrl}+D</HotKey>
      </MenuItem>

      <MenuDivider />

      <MenuItem onClick={onClickSelectAll}>
        <Localized name="select-all" />
        <HotKey>{envString.cmdOrCtrl}+A</HotKey>
      </MenuItem>

      <MenuItem onClick={onClickSelectNextNote} disabled={!anySelectedNotes}>
        <Localized name="select-next" />
        <HotKey>→</HotKey>
      </MenuItem>

      <MenuItem
        onClick={onClickSelectPreviousNote}
        disabled={!anySelectedNotes}
      >
        <Localized name="select-previous" />
        <HotKey>←</HotKey>
      </MenuItem>

      <MenuDivider />

      {selectedNotesMenuItems}
    </EditMenuPortal>
  )
}
