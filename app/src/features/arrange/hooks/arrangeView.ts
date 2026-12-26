import { ArrangeEventsClipboardDataSchema } from "@signal-app/arrange-editor"
import type { BatchUpdateOperation, HumanizeRange } from "@signal-app/core"
import { useHistory } from "../../../hooks/useHistory"
import { usePlayer } from "../../../hooks/usePlayer"
import { useQuantizer } from "../../../hooks/useQuantizer"
import { useSongCallback } from "../../../hooks/useSongCallback"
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
  const { getPosition } = usePlayer()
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

export const useArrangeQuantizeSelection = () => {
  const { pushHistory } = useHistory()
  const { selection } = useArrangeView()
  const { forceQuantizeRound } = useQuantizer()
  const arrangeEditor = useArrangeEditor()

  return () => {
    if (selection === null) {
      return
    }
    pushHistory()
    arrangeEditor.quantizeSelection(selection, forceQuantizeRound)
  }
}

export const useArrangeHumanizeSelection = () => {
  const { pushHistory } = useHistory()
  const { selection } = useArrangeView()
  const arrangeEditor = useArrangeEditor()

  return (range: HumanizeRange) => {
    if (selection === null) {
      return
    }
    pushHistory()
    arrangeEditor.humanizeSelection(selection, range)
  }
}

export const useArrangeSelectAll = () => {
  const { setSelection } = useArrangeView()
  const { quantizeCeil } = useQuantizer()
  const getEndOfSong = useSongCallback((song) => song.endOfSong)
  const arrangeEditor = useArrangeEditor()

  return () => {
    setSelection({
      fromTick: 0,
      // a range does not include its end
      toTick: quantizeCeil(getEndOfSong() + 1),
      fromTrackIndex: 0,
      toTrackIndex: arrangeEditor.getTrackCount(),
    })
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
