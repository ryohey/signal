import { useGlobalClipboardEvents } from "../../../hooks/useGlobalClipboardEvents"
import { useRouter } from "../../../hooks/useRouter"
import {
  useCopyControlSelection,
  useDeleteControlSelection,
  usePasteControlSelection,
} from "./control"
import { useControlSelection } from "./useControlSelection"

export function useControlPaneGlobalKeyboardShortcut() {
  const { path } = useRouter()
  const { selectedEventIds: controlSelectedEventIds } = useControlSelection()
  const copyControlSelection = useCopyControlSelection()
  const deleteControlSelection = useDeleteControlSelection()
  const pasteControlSelection = usePasteControlSelection()

  const onCopy = () => {
    if (path !== "/track") {
      return
    }
    if (controlSelectedEventIds.length > 0) {
      copyControlSelection()
    }
  }

  const onCut = () => {
    if (path !== "/track") {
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
}
