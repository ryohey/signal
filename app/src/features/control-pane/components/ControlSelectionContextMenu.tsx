import { ValueEventType } from "@signal-app/control-editor"
import {
  ContextMenu,
  type ContextMenuProps,
  ContextMenuHotKey as HotKey,
  MenuDivider,
  MenuItem,
} from "@signal-app/ui"
import type { FC } from "react"
import { envString } from "../../../localize/envString"
import { Localized } from "../../../localize/useLocalization"
import {
  useCopyControlSelection,
  useDeleteControlSelection,
  useDuplicateControlSelection,
  usePasteControlSelection,
} from "../hooks/control"
import { useControlEditor } from "../hooks/useControlEditor"
import { useControlPane } from "../hooks/useControlPane"
import { useControlSelection } from "../hooks/useControlSelection"

export const ControlSelectionContextMenu: FC<ContextMenuProps> = (props) => {
  const { handleClose } = props
  const { setValueDialog } = useControlPane()
  const { selectedEventIds } = useControlSelection()
  const controlEditor = useControlEditor()
  const isEventSelected = selectedEventIds.length > 0
  const copyControlSelection = useCopyControlSelection()
  const deleteControlSelection = useDeleteControlSelection()
  const duplicateControlSelection = useDuplicateControlSelection()
  const pasteControlSelection = usePasteControlSelection()

  const onClickCut = () => {
    copyControlSelection()
    deleteControlSelection()
  }

  const onClickCopy = () => {
    copyControlSelection()
  }

  const onClickPaste = () => {
    pasteControlSelection()
  }

  const onClickDuplicate = () => {
    duplicateControlSelection()
  }

  const onClickDelete = () => {
    deleteControlSelection()
  }

  const onClickSetValue = () => {
    // start from the value of the first selected point
    const [item] = controlEditor.getItemsByIds(selectedEventIds)
    setValueDialog({
      initialValue:
        item !== undefined
          ? ValueEventType.toDisplayValue(controlEditor.type, item.value)
          : 0,
    })
    handleClose()
  }

  return (
    <ContextMenu {...props}>
      <MenuItem onClick={onClickCut} disabled={!isEventSelected}>
        <Localized name="cut" />
        <HotKey>{envString.cmdOrCtrl}+X</HotKey>
      </MenuItem>
      <MenuItem onClick={onClickCopy} disabled={!isEventSelected}>
        <Localized name="copy" />
        <HotKey>{envString.cmdOrCtrl}+C</HotKey>
      </MenuItem>
      <MenuItem onClick={onClickPaste}>
        <Localized name="paste" />
        <HotKey>{envString.cmdOrCtrl}+V</HotKey>
      </MenuItem>
      <MenuItem onClick={onClickDuplicate} disabled={!isEventSelected}>
        <Localized name="duplicate" />
        <HotKey>{envString.cmdOrCtrl}+D</HotKey>
      </MenuItem>
      <MenuItem onClick={onClickDelete} disabled={!isEventSelected}>
        <Localized name="delete" />
        <HotKey>Del</HotKey>
      </MenuItem>
      <MenuDivider />
      <MenuItem onClick={onClickSetValue} disabled={!isEventSelected}>
        <Localized name="set-value" />
      </MenuItem>
    </ContextMenu>
  )
}
