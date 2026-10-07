import { useGlobalClipboardEvents } from "../../../hooks/useGlobalClipboardEvents"
import { useRouter } from "../../../hooks/useRouter"
import {
  useCopyTempoSelection,
  useDeleteTempoSelection,
  usePasteTempoSelection,
} from "./tempo"

export function useTempoEditorGlobalKeyboardShortcut() {
  "use memo"
  const { path } = useRouter()
  const copyTempoSelection = useCopyTempoSelection()
  const deleteTempoSelection = useDeleteTempoSelection()
  const pasteTempoSelection = usePasteTempoSelection()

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
}
