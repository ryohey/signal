import { ValueEventType } from "@signal-app/control-editor"
import {
  ContextMenu,
  type ContextMenuProps,
  MenuDivider,
  MenuItem,
} from "@signal-app/ui"
import type { FC } from "react"
import { SelectionContextItems } from "../../../components/SelectionMenuItems"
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
      <SelectionContextItems
        disabled={!isEventSelected}
        cut={onClickCut}
        copy={copyControlSelection}
        paste={pasteControlSelection}
        remove={deleteControlSelection}
        duplicate={duplicateControlSelection}
      />
      <MenuDivider />
      <MenuItem onClick={onClickSetValue} disabled={!isEventSelected}>
        <Localized name="set-value" />
      </MenuItem>
    </ContextMenu>
  )
}
