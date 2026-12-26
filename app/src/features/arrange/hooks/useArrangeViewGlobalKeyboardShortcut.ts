import { useElectronMenu } from "../../../hooks/useElectronMenu"
import { useGlobalClipboardEvents } from "../../../hooks/useGlobalClipboardEvents"
import { useRouter } from "../../../hooks/useRouter"
import {
  useArrangeCopySelection,
  useArrangeDeleteSelection,
  useArrangeDuplicateSelection,
  useArrangePasteSelection,
  useArrangeQuantizeSelection,
  useArrangeSelectAll,
  useArrangeTransposeSelection,
} from "./arrangeView"
import { useArrangeView } from "./useArrangeView"

export function useArrangeViewGlobalKeyboardShortcut() {
  const { path } = useRouter()
  const arrangeCopySelection = useArrangeCopySelection()
  const arrangeDeleteSelection = useArrangeDeleteSelection()
  const arrangePasteSelection = useArrangePasteSelection()
  const arrangeDuplicateSelection = useArrangeDuplicateSelection()
  const arrangeQuantizeSelection = useArrangeQuantizeSelection()
  const arrangeTransposeSelection = useArrangeTransposeSelection()
  const arrangeSelectAll = useArrangeSelectAll()
  const {
    setOpenTransposeDialog,
    setOpenVelocityDialog,
    setOpenHumanizeDialog,
  } = useArrangeView()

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

  useElectronMenu({
    onDuplicate: arrangeDuplicateSelection,
    onDelete: arrangeDeleteSelection,
    onSelectAll: arrangeSelectAll,
    onQuantize: arrangeQuantizeSelection,
    onTransposeUpOctave: () => arrangeTransposeSelection(12),
    onTransposeDownOctave: () => arrangeTransposeSelection(-12),
    onTranspose: () => setOpenTransposeDialog(true),
    onHumanize: () => setOpenHumanizeDialog(true),
    onVelocity: () => setOpenVelocityDialog(true),
  })
}
