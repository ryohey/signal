import { ArrangeEventsClipboardDataSchema } from "@signal-app/arrange-editor"
import type { BatchUpdateOperation } from "@signal-app/core"
import { useHistory } from "../../../hooks/useHistory"
import { usePlayerCallback } from "../../../hooks/usePlayerCallback"
import {
  readClipboardData,
  readJSONFromClipboard,
  writeClipboardData,
} from "../../../services/Clipboard"
import { useArrangeEditor } from "./useArrangeEditor"
import { useArrangeView } from "./useArrangeView"

export const useArrangeCopySelection = () => {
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
  const getPosition = usePlayerCallback((player) => player.position)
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
    arrangeEditor.pasteEventsAt(data, getPosition(), selectedTrackIndex)
  }
}

export const useArrangeDeleteSelection = () => {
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
  const arrangeCopySelection = useArrangeCopySelection()
  const arrangeDeleteSelection = useArrangeDeleteSelection()

  return () => {
    arrangeCopySelection()
    arrangeDeleteSelection()
  }
}

export const useArrangeTransposeSelection = () => {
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
