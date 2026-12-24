import { useKeyboardShortcut } from "../../../hooks/useKeyboardShortcut"
import {
  useArrangeCopySelection,
  useArrangeCutSelection,
  useArrangeDeleteSelection,
  useArrangeDuplicateSelection,
  useArrangePasteSelection,
  useArrangeSelectAll,
} from "./arrangeView"
import { useArrangeTransform } from "./useArrangeTransform"
import { useArrangeView } from "./useArrangeView"

const SCROLL_DELTA = 24

export const useArrangeViewKeyboardShortcut = () => {
  const { resetSelection, setOpenTransposeDialog } = useArrangeView()
  const { scrollBy } = useArrangeTransform()
  const arrangeDeleteSelection = useArrangeDeleteSelection()
  const arrangeCopySelection = useArrangeCopySelection()
  const arrangePasteSelection = useArrangePasteSelection()
  const arrangeDuplicateSelection = useArrangeDuplicateSelection()
  const arrangeSelectAll = useArrangeSelectAll()
  const arrangeCutSelection = useArrangeCutSelection()

  const actions = [
    { code: "Escape", run: () => resetSelection() },
    { code: "Delete", run: () => arrangeDeleteSelection() },
    { code: "Backspace", run: () => arrangeDeleteSelection() },
    {
      code: "KeyA",
      metaKey: true,
      run: arrangeSelectAll,
    },
    {
      code: "ArrowUp",
      metaKey: true,
      run: () => scrollBy(0, SCROLL_DELTA),
    },
    {
      code: "ArrowDown",
      metaKey: true,
      run: () => scrollBy(0, -SCROLL_DELTA),
    },
    {
      code: "KeyT",
      run: () => setOpenTransposeDialog(true),
    },
    {
      code: "KeyD",
      metaKey: true,
      run: () => arrangeDuplicateSelection(),
    },
    {
      code: "KeyC",
      metaKey: true,
      run: () => arrangeCopySelection(),
    },
    {
      code: "KeyV",
      metaKey: true,
      run: () => arrangePasteSelection(),
    },
    {
      code: "KeyX",
      metaKey: true,
      run: () => arrangeCutSelection(),
    },
  ]

  return useKeyboardShortcut({
    actions,
    onCut: arrangeCutSelection,
    onCopy: arrangeCopySelection,
    onPaste: arrangePasteSelection,
  })
}
