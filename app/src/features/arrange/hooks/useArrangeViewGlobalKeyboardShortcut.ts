import { useGlobalClipboardEvents } from "../../../hooks/useGlobalClipboardEvents"
import { useRouter } from "../../../hooks/useRouter"
import {
  useArrangeCopySelection,
  useArrangeDeleteSelection,
  useArrangePasteSelection,
} from "./arrangeView"

export function useArrangeViewGlobalKeyboardShortcut() {
  "use memo"
  const { path } = useRouter()
  const arrangeCopySelection = useArrangeCopySelection()
  const arrangeDeleteSelection = useArrangeDeleteSelection()
  const arrangePasteSelection = useArrangePasteSelection()

  const onCut = () => {
    if (path !== "/arrange") {
      return
    }
    arrangeCopySelection()
    arrangeDeleteSelection()
  }

  const onCopy = () => {
    if (path !== "/arrange") {
      return
    }
    arrangeCopySelection()
  }

  const onPaste = () => {
    if (path !== "/arrange") {
      return
    }
    arrangePasteSelection()
  }

  useGlobalClipboardEvents({
    onCut,
    onCopy,
    onPaste,
  })
}
