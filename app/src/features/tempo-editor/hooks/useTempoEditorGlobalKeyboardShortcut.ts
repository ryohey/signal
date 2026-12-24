import { useElectronMenu } from "../../../hooks/useElectronMenu"
import { useGlobalClipboardEvents } from "../../../hooks/useGlobalClipboardEvents"
import { useRouter } from "../../../hooks/useRouter"
import {
  useCopyTempoSelection,
  useDeleteTempoSelection,
  useDuplicateTempoSelection,
  usePasteTempoSelection,
  useSelectAllTempoEvents,
} from "./tempo"

export function useTempoEditorGlobalKeyboardShortcut() {
  const { path } = useRouter()
  const copyTempoSelection = useCopyTempoSelection()
  const deleteTempoSelection = useDeleteTempoSelection()
  const duplicateTempoSelection = useDuplicateTempoSelection()
  const pasteTempoSelection = usePasteTempoSelection()
  const selectAllTempoEvents = useSelectAllTempoEvents()

  const onCut = () => {
    if (path !== "/tempo") {
      return
    }
    copyTempoSelection()
    deleteTempoSelection()
  }

  const onCopy = () => {
    if (path !== "/tempo") {
      return
    }
    copyTempoSelection()
  }

  const onPaste = () => {
    if (path !== "/tempo") {
      return
    }
    pasteTempoSelection()
  }

  useGlobalClipboardEvents({
    onCut,
    onCopy,
    onPaste,
  })

  useElectronMenu({
    onDuplicate: duplicateTempoSelection,
    onDelete: deleteTempoSelection,
    onSelectAll: selectAllTempoEvents,
  })
}
