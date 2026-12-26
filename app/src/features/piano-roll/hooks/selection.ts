import type { HumanizeRange } from "@signal-app/core"
import { PianoNotesClipboardDataSchema } from "@signal-app/pianoroll-editor"
import { useHistory } from "../../../hooks/useHistory"
import { usePlayer } from "../../../hooks/usePlayer"
import { usePreviewNote } from "../../../hooks/usePreviewNote"
import {
  readClipboardData,
  readJSONFromClipboard,
  writeClipboardData,
} from "../../../services/Clipboard"
import { Selection } from "../entities/Selection"
import { usePianoRoll, usePianoRollQuantizer } from "./usePianoRoll"
import { usePianoRollEditor } from "./usePianoRollEditor"

export const useTransposeSelection = () => {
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
    // Remove selected notes and clear the selection
    pianoRollEditor.removeNotes(selectedNoteIds)
    setSelection(null)
    setSelectedNoteIds([])
  }
}

// Paste notes copied to the current position
export const usePasteSelection = () => {
  const { getPosition } = usePlayer()
  const { pushHistory } = useHistory()
  const pianoRollEditor = usePianoRollEditor()

  return async (e?: ClipboardEvent) => {
    const obj = e ? readJSONFromClipboard(e) : await readClipboardData()
    const { data } = PianoNotesClipboardDataSchema.safeParse(obj)

    if (!data) {
      return
    }

    pushHistory()

    pianoRollEditor.addClipboardNotes(data, getPosition())
  }
}

export const useCutSelection = () => {
  const copySelection = useCopySelection()
  const deleteSelection = useDeleteSelection()
  return () => {
    copySelection()
    deleteSelection()
  }
}

export const useDuplicateSelection = () => {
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
  const { setSelectedNoteIds } = usePianoRoll()

  return (noteId: number) => {
    setSelectedNoteIds([noteId])
  }
}

const useSelectNeighborNote = () => {
  const { selectedNoteIds, selectedTrackId } = usePianoRoll()
  const { previewNoteOn } = usePreviewNote(selectedTrackId)
  const pianoRollEditor = usePianoRollEditor()
  const selectNote = useSelectNote()

  return (deltaIndex: number) => {
    const nextNote = pianoRollEditor.getNeighborNote(
      deltaIndex,
      selectedNoteIds,
    )
    if (nextNote === null) {
      return
    }

    selectNote(nextNote.id)
    previewNoteOn(nextNote.noteNumber, nextNote.duration)
  }
}

export const useSelectNextNote = () => {
  const selectNeighborNote = useSelectNeighborNote()
  return () => selectNeighborNote(1)
}

export const useSelectPreviousNote = () => {
  const selectNeighborNote = useSelectNeighborNote()
  return () => selectNeighborNote(-1)
}

export const useQuantizeSelectedNotes = () => {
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

export const useHumanizeSelectedNotes = () => {
  const { selectedNoteIds } = usePianoRoll()
  const { pushHistory } = useHistory()
  const pianoRollEditor = usePianoRollEditor()

  return (range: HumanizeRange) => {
    if (selectedNoteIds.length === 0) {
      return
    }
    pushHistory()
    pianoRollEditor.humanizeNotes(selectedNoteIds, range)
  }
}

export const useSelectAllNotes = () => {
  const { setSelectedNoteIds } = usePianoRoll()
  const pianoRollEditor = usePianoRollEditor()

  return () => {
    setSelectedNoteIds(pianoRollEditor.getAllNoteIds())
  }
}

export const useSelectNotesOfPitch = () => {
  const { setSelection, setSelectedNoteIds } = usePianoRoll()
  const pianoRollEditor = usePianoRollEditor()

  return (noteNumber: number) => {
    setSelection(null)
    setSelectedNoteIds(pianoRollEditor.getNoteIdsOfPitch(noteNumber))
  }
}
