import { useKeyboardShortcut } from "../../../hooks/useKeyboardShortcut"
import {
  useCopyControlSelection,
  useCutControlSelection,
  useDeleteControlSelection,
  useDuplicateControlSelection,
  usePasteControlSelection,
  useSelectAllControlEvents,
} from "./control"
import { useControlSelection } from "./useControlSelection"

export const useControlPaneKeyboardShortcut = () => {
  const { resetSelection } = useControlSelection()
  const deleteControlSelection = useDeleteControlSelection()
  const copyControlSelection = useCopyControlSelection()
  const duplicateControlSelection = useDuplicateControlSelection()
  const pasteControlSelection = usePasteControlSelection()
  const selectAllControlEvents = useSelectAllControlEvents()
  const cutControlSelection = useCutControlSelection()

  const actions = [
    { code: "Escape", run: resetSelection },
    { code: "Backspace", run: deleteControlSelection },
    { code: "Delete", run: deleteControlSelection },
    {
      code: "KeyA",
      metaKey: true,
      run: selectAllControlEvents,
    },
    {
      code: "KeyC",
      metaKey: true,
      run: copyControlSelection,
    },
    {
      code: "KeyV",
      metaKey: true,
      run: () => pasteControlSelection(),
    },
    {
      code: "KeyX",
      metaKey: true,
      run: cutControlSelection,
    },
    {
      code: "KeyD",
      metaKey: true,
      run: () => duplicateControlSelection(),
    },
  ]

  return useKeyboardShortcut({
    actions,
    onCopy: copyControlSelection,
    onPaste: pasteControlSelection,
    onCut: cutControlSelection,
  })
}
