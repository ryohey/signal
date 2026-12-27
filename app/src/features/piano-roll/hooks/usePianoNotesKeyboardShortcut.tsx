import { useKeyboardShortcut } from "../../../hooks/useKeyboardShortcut"
import {
  useCopySelection,
  useCutSelection,
  useDeleteSelection,
  useDuplicateSelection,
  usePasteSelection,
  useQuantizeSelectedNotes,
  useSelectNextNote,
  useSelectPreviousNote,
  useTransposeSelection,
} from "./selection"
import { usePianoRoll } from "./usePianoRoll"
import { usePianoRollTool } from "./usePianoRollTool"

export const usePianoNotesKeyboardShortcut = () => {
  const selectNextNote = useSelectNextNote()
  const selectPreviousNote = useSelectPreviousNote()
  const copySelection = useCopySelection()
  const deleteSelection = useDeleteSelection()
  const pasteSelection = usePasteSelection()
  const cutSelection = useCutSelection()
  const duplicateSelection = useDuplicateSelection()
  const quantizeSelectedNotes = useQuantizeSelectedNotes()
  const transposeSelection = useTransposeSelection()
  const { resetSelection } = usePianoRoll()
  const tool = usePianoRollTool()
  const { setOpenTransposeDialog } = usePianoRoll()

  const actions = [
    {
      code: "KeyC",
      metaKey: true,
      run: copySelection,
    },
    {
      code: "KeyV",
      metaKey: true,
      run: () => pasteSelection(),
    },
    {
      code: "KeyX",
      metaKey: true,
      run: cutSelection,
    },
    {
      code: "KeyD",
      metaKey: true,
      run: duplicateSelection,
    },
    {
      code: "KeyQ",
      run: quantizeSelectedNotes,
    },
    {
      code: "KeyT",
      run: () => setOpenTransposeDialog(true),
    },
    { code: "Delete", run: deleteSelection },
    {
      code: "Backspace",
      run: deleteSelection,
    },
    {
      code: "ArrowUp",
      shiftKey: true,
      run: () => transposeSelection(12),
    },
    {
      code: "ArrowUp",
      run: () => transposeSelection(1),
    },
    {
      code: "ArrowDown",
      shiftKey: true,
      run: () => transposeSelection(-12),
    },
    {
      code: "ArrowDown",
      run: () => transposeSelection(-1),
    },
    {
      code: "ArrowRight",
      run: selectNextNote,
      enabled: () => tool === "pencil",
    },
    {
      code: "ArrowLeft",
      run: selectPreviousNote,
      enabled: () => tool === "pencil",
    },
    { code: "Escape", run: resetSelection },
  ]

  return useKeyboardShortcut({
    actions,
    onCopy: copySelection,
    onPaste: pasteSelection,
    onCut: cutSelection,
  })
}
