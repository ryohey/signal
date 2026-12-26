import { useElectronMenu } from "../../../hooks/useElectronMenu"
import { useGlobalClipboardEvents } from "../../../hooks/useGlobalClipboardEvents"
import { useRouter } from "../../../hooks/useRouter"
import { isControlPaneFocused } from "../../control-pane/helpers/isControlPaneFocused"
import { isEventListFocused } from "../../event-list/helpers/focus"
import {
  useCopySelection,
  useDeleteSelection,
  useDuplicateSelection,
  usePasteSelection,
  useQuantizeSelectedNotes,
  useSelectAllNotes,
  useSelectNextNote,
  useSelectPreviousNote,
  useTransposeSelection,
} from "./selection"
import { usePianoRoll } from "./usePianoRoll"
import { usePianoRollVelocityDialog } from "./usePianoRollVelocityDialog"

export function usePianoRollGlobalKeyboardShortcuts() {
  const { selectedNoteIds } = usePianoRoll()
  const { path } = useRouter()
  const copySelection = useCopySelection()
  const deleteSelection = useDeleteSelection()
  const pasteSelection = usePasteSelection()

  const onCut = () => {
    if (path !== "/track" || isEventListFocused()) {
      return
    }
    if (selectedNoteIds.length > 0) {
      copySelection()
      deleteSelection()
    }
  }

  const onCopy = () => {
    if (path !== "/track" || isEventListFocused()) {
      return
    }
    if (selectedNoteIds.length > 0) {
      copySelection()
    }
  }

  const onPaste = () => {
    if (path !== "/track") {
      return
    }
    pasteSelection()
  }

  useGlobalClipboardEvents({
    onCut,
    onCopy,
    onPaste,
  })

  useElectronShortcuts()
}

function useElectronShortcuts() {
  const deleteSelection = useDeleteSelection()
  const duplicateSelection = useDuplicateSelection()
  const selectAllNotes = useSelectAllNotes()
  const selectNextNote = useSelectNextNote()
  const selectPreviousNote = useSelectPreviousNote()
  const quantizeSelectedNotes = useQuantizeSelectedNotes()
  const transposeSelection = useTransposeSelection()
  const { setOpenTransposeDialog, setOpenHumanizeDialog } = usePianoRoll()
  const { setOpen: setOpenVelocityDialog } = usePianoRollVelocityDialog()

  // the control pane and the event list handle these while they have the focus
  const unlessElsewhere = (run: () => void) => () => {
    if (!isControlPaneFocused() && !isEventListFocused()) {
      run()
    }
  }

  useElectronMenu({
    onDuplicate: unlessElsewhere(duplicateSelection),
    onDelete: unlessElsewhere(deleteSelection),
    onSelectAll: unlessElsewhere(selectAllNotes),
    onSelectNextNote: selectNextNote,
    onSelectPreviousNote: selectPreviousNote,
    onQuantize: quantizeSelectedNotes,
    onTransposeUpOctave: () => transposeSelection(12),
    onTransposeDownOctave: () => transposeSelection(-12),
    onTranspose: () => setOpenTransposeDialog(true),
    onHumanize: () => setOpenHumanizeDialog(true),
    onVelocity: () => setOpenVelocityDialog(true),
  })
}
