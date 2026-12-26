import { useElectronMenu } from "../../../hooks/useElectronMenu"
import { useGlobalClipboardEvents } from "../../../hooks/useGlobalClipboardEvents"
import { useRouter } from "../../../hooks/useRouter"
import { isEventListFocused } from "../../event-list/helpers/focus"
import { isControlPaneFocused } from "../helpers/isControlPaneFocused"
import {
  useCopyControlSelection,
  useDeleteControlSelection,
  useDuplicateControlSelection,
  usePasteControlSelection,
  useSelectAllControlEvents,
} from "./control"
import { useControlSelection } from "./useControlSelection"

export function useControlPaneGlobalKeyboardShortcut() {
  const { path } = useRouter()
  const { selectedEventIds: controlSelectedEventIds } = useControlSelection()
  const copyControlSelection = useCopyControlSelection()
  const deleteControlSelection = useDeleteControlSelection()
  const duplicateControlSelection = useDuplicateControlSelection()
  const pasteControlSelection = usePasteControlSelection()
  const selectAllControlEvents = useSelectAllControlEvents()

  const onCopy = () => {
    if (path !== "/track" || isEventListFocused()) {
      return
    }
    if (controlSelectedEventIds.length > 0) {
      copyControlSelection()
    }
  }

  const onCut = () => {
    if (path !== "/track" || isEventListFocused()) {
      return
    }
    if (controlSelectedEventIds.length > 0) {
      copyControlSelection()
      deleteControlSelection()
    }
  }

  const onPaste = () => {
    if (path !== "/track") {
      return
    }
    pasteControlSelection()
  }

  useGlobalClipboardEvents({
    onCopy,
    onCut,
    onPaste,
  })

  // the piano roll handles the menu when the focus is elsewhere
  const whenFocused = (run: () => void) => () => {
    if (isControlPaneFocused()) {
      run()
    }
  }

  useElectronMenu({
    onDuplicate: whenFocused(duplicateControlSelection),
    onDelete: whenFocused(deleteControlSelection),
    onSelectAll: whenFocused(selectAllControlEvents),
  })
}
