import { PianoNotesClipboardDataSchema } from "@signal-app/pianoroll-editor"
import { useCallback } from "react"
import { useHistory } from "../../../hooks/useHistory"
import { usePlayer } from "../../../hooks/usePlayer"
import { usePreviewNote } from "../../../hooks/usePreviewNote"
import {
  readClipboardData,
  readJSONFromClipboard,
  writeClipboardData,
} from "../../../services/Clipboard"
import { useControlPane } from "../../control-pane/hooks/useControlPane"
import { Selection } from "../entities/Selection"
import { usePianoRoll, usePianoRollQuantizer } from "./usePianoRoll"
import { usePianoRollEditor } from "./usePianoRollEditor"

export const useTransposeSelection = () => {
  "use memo"
  const { selection, selectedNoteIds, setSelection } = usePianoRoll()
  const { pushHistory } = useHistory()
  const pianoRollEditor = usePianoRollEditor()

  return (deltaPitch: number) => {
    pushHistory()

    if (selection !== null) {
      const s = Selection.moved(selection, 0, deltaPitch)
      setSelection(s)
    }

    pianoRollEditor.transposeNotes(selectedNoteIds, deltaPitch)
  }
}

export const useCloneSelection = () => {
  "use memo"
  const { selection, selectedNoteIds, setSelectedNoteIds } = usePianoRoll()
  const pianoRollEditor = usePianoRollEditor()

  return () => {
    if (selection === null) {
      return
    }
    // Create a selection that copies notes within selection
    const newNoteIds = pianoRollEditor.cloneNotes(selectedNoteIds)
    setSelectedNoteIds(newNoteIds)
  }
}

export const useCopySelection = () => {
  "use memo"
  const { selection, selectedNoteIds } = usePianoRoll()
  const pianoRollEditor = usePianoRollEditor()

  return async () => {
    if (selectedNoteIds.length === 0) {
      return
    }
    const data = pianoRollEditor.getNotesClipboardData(
      selectedNoteIds,
      selection?.fromTick,
    )
    if (!data) {
      return
    }
    await writeClipboardData(data)
  }
}

export const useDeleteSelection = () => {
  "use memo"
  const { selection, selectedNoteIds, setSelection, setSelectedNoteIds } =
    usePianoRoll()
  const pianoRollEditor = usePianoRollEditor()
  const { pushHistory } = useHistory()

  return () => {
    if (selectedNoteIds.length === 0 && selection === null) {
      return
    }

    pushHistory()

    // 選択範囲と選択されたノートを削除
    // Remove selected notes and selected notes
    pianoRollEditor.removeNotes(selectedNoteIds)
    setSelection(null)
    setSelectedNoteIds([])
  }
}

// Paste notes copied to the current position
export const usePasteSelection = () => {
  "use memo"
  const { position } = usePlayer()
  const { pushHistory } = useHistory()
  const pianoRollEditor = usePianoRollEditor()

  return async (e?: ClipboardEvent) => {
    const obj = e ? readJSONFromClipboard(e) : await readClipboardData()
    const { data } = PianoNotesClipboardDataSchema.safeParse(obj)

    if (!data) {
      return
    }

    pushHistory()

    pianoRollEditor.addClipboardNotes(data, position)
  }
}

export const useCutSelection = () => {
  "use memo"
  const copySelection = useCopySelection()
  const deleteSelection = useDeleteSelection()
  return () => {
    copySelection()
    deleteSelection()
  }
}

export const useDuplicateSelection = () => {
  "use memo"
  const { selection, selectedNoteIds, setSelection, setSelectedNoteIds } =
    usePianoRoll()
  const { pushHistory } = useHistory()
  const pianoRollEditor = usePianoRollEditor()

  return () => {
    if (selection === null && selectedNoteIds.length === 0) {
      return
    }

    pushHistory()

    // move to the end of selection
    const deltaTick = selection ? selection.toTick - selection.fromTick : 0
    const { addedNoteIds, deltaTick: newDeltaTick } =
      pianoRollEditor.duplicateNotes(selectedNoteIds, deltaTick)

    if (selection) {
      setSelection(Selection.moved(selection, newDeltaTick, 0))
    }
    setSelectedNoteIds(addedNoteIds)
  }
}

export const useSelectNote = () => {
  "use memo"
  const { setSelectedNoteIds } = usePianoRoll()
  const { setSelectedEventIds } = useControlPane()

  return (noteId: number) => {
    setSelectedEventIds([])
    setSelectedNoteIds([noteId])
  }
}

const useSelectNeighborNote = () => {
  const { selectedNoteIds } = usePianoRoll()
  const { previewNoteOn } = usePreviewNote()
  const pianoRollEditor = usePianoRollEditor()
  const selectNote = useSelectNote()

  return useCallback(
    (deltaIndex: number) => {
      const nextNote = pianoRollEditor.getNeighborNote(
        deltaIndex,
        selectedNoteIds,
      )
      if (nextNote === null) {
        return
      }

      selectNote(nextNote.id)
      previewNoteOn(nextNote.noteNumber, nextNote.duration)
    },
    [selectedNoteIds, pianoRollEditor, selectNote, previewNoteOn],
  )
}

export const useSelectNextNote = () => {
  "use memo"
  const selectNeighborNote = useSelectNeighborNote()
  return () => selectNeighborNote(1)
}

export const useSelectPreviousNote = () => {
  "use memo"
  const selectNeighborNote = useSelectNeighborNote()
  return () => selectNeighborNote(-1)
}

export const useQuantizeSelectedNotes = () => {
  "use memo"
  const { selectedNoteIds } = usePianoRoll()
  const { forceQuantizeRound } = usePianoRollQuantizer()
  const { pushHistory } = useHistory()
  const pianoRollEditor = usePianoRollEditor()

  return () => {
    if (selectedNoteIds.length === 0) {
      return
    }
    pushHistory()
    pianoRollEditor.quantizeNotes(selectedNoteIds, forceQuantizeRound)
  }
}

export const useSelectAllNotes = () => {
  "use memo"
  const { setSelectedNoteIds } = usePianoRoll()
  const pianoRollEditor = usePianoRollEditor()
  const { setSelectedEventIds } = useControlPane()

  return () => {
    setSelectedNoteIds(pianoRollEditor.getAllNoteIds())
    setSelectedEventIds([])
  }
}
