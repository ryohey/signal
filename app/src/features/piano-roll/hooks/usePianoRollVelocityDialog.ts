import type { BatchUpdateOperation } from "@signal-app/core"
import { atom } from "jotai"
import { atomSlice, useAtomSlice } from "jotai-slice"
import { useHistory } from "../../../hooks/useHistory"
import { usePianoRoll } from "./usePianoRoll"
import { usePianoRollEditor } from "./usePianoRollEditor"

export const useBatchUpdateSelectedNotesVelocity = () => {
  const { selectedNoteIds } = usePianoRoll()
  const { pushHistory } = useHistory()
  const pianoRollEditor = usePianoRollEditor()

  return (operation: BatchUpdateOperation) => {
    pushHistory()
    pianoRollEditor.batchUpdateNotesVelocity(selectedNoteIds, operation)
  }
}

const pianoRollVelocityDialogSlice = atomSlice({
  state: {
    open: atom<boolean>(false),
  },
})

export const usePianoRollVelocityDialog = () =>
  useAtomSlice(pianoRollVelocityDialogSlice)
