import { ArrangeEventsClipboardDataSchema } from "@signal-app/arrange-editor"
import type { BatchUpdateOperation } from "@signal-app/core"
import { useHistory } from "../../../hooks/useHistory"
import { usePlayer } from "../../../hooks/usePlayer"
import {
  readClipboardData,
  readJSONFromClipboard,
  writeClipboardData,
} from "../../../services/Clipboard"
import { useArrangeEditor } from "./useArrangeEditor"
import { useArrangeView } from "./useArrangeView"

export const useArrangeCopySelection = () => {
  "use memo"
  const { selection } = useArrangeView()
  const arrangeEditor = useArrangeEditor()

  return () => {
    if (selection === null) {
      return
    }
    writeClipboardData(arrangeEditor.getEventsClipboardData(selection))
  }
}

export const useArrangePasteSelection = () => {
  "use memo"
  const { position } = usePlayer()
  const { pushHistory } = useHistory()
  const { selectedTrackIndex } = useArrangeView()
  const arrangeEditor = useArrangeEditor()

  return async (e?: ClipboardEvent) => {
    const obj = e ? readJSONFromClipboard(e) : await readClipboardData()
    const { data, error } = ArrangeEventsClipboardDataSchema.safeParse(obj)
    if (!data) {
      console.error("Invalid clipboard data", error)
      return
    }
    pushHistory()
    arrangeEditor.pasteEventsAt(data, position, selectedTrackIndex)
  }
}

export const useArrangeDeleteSelection = () => {
  "use memo"
  const { pushHistory } = useHistory()
  const { setSelection, selection } = useArrangeView()
  const arrangeEditor = useArrangeEditor()

  return () => {
    if (selection === null) {
      return
    }
    pushHistory()
    arrangeEditor.removeSelection(selection)
    setSelection(null)
  }
}

export const useArrangeCutSelection = () => {
  "use memo"
  const arrangeCopySelection = useArrangeCopySelection()
  const arrangeDeleteSelection = useArrangeDeleteSelection()

  return () => {
    arrangeCopySelection()
    arrangeDeleteSelection()
  }
}

export const useArrangeTransposeSelection = () => {
  "use memo"
  const { pushHistory } = useHistory()
  const { selection } = useArrangeView()
  const arrangeEditor = useArrangeEditor()

  return (deltaPitch: number) => {
    if (selection === null) {
      return
    }
    pushHistory()
    arrangeEditor.transposeSelection(selection, deltaPitch)
  }
}

export const useArrangeDuplicateSelection = () => {
  "use memo"
  const { pushHistory } = useHistory()
  const { selection, setSelection } = useArrangeView()
  const arrangeEditor = useArrangeEditor()

  return () => {
    if (selection === null) {
      return
    }
    pushHistory()
    setSelection(arrangeEditor.duplicateSelection(selection) ?? null)
  }
}

export const useArrangeBatchUpdateSelectedNotesVelocity = () => {
  "use memo"
  const { pushHistory } = useHistory()
  const { selection } = useArrangeView()
  const arrangeEditor = useArrangeEditor()

  return (operation: BatchUpdateOperation) => {
    if (selection === null) {
      return
    }
    pushHistory()
    arrangeEditor.batchUpdateSelectionVelocity(selection, operation)
  }
}
