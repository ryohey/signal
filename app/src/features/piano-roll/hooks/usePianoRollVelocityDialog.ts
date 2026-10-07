import type { BatchUpdateOperation } from "@signal-app/core"
import { atom, useAtomValue, useSetAtom } from "jotai"
import { useHistory } from "../../../hooks/useHistory"
import { usePianoRoll } from "./usePianoRoll"
import { usePianoRollEditor } from "./usePianoRollEditor"

const useBatchUpdateSelectedNotesVelocity = () => {
  const { selectedNoteIds } = usePianoRoll()
  const { pushHistory } = useHistory()
  const pianoRollEditor = usePianoRollEditor()

  return (operation: BatchUpdateOperation) => {
    pushHistory()
    pianoRollEditor.batchUpdateNotesVelocity(selectedNoteIds, operation)
  }
}

export function usePianoRollVelocityDialog() {
  "use no memo"
  return {
    setOpen: useSetAtom(openVelocityDialogAtom),
    get isOpen() {
      return useAtomValue(openVelocityDialogAtom)
    },
    updateVelocity: useBatchUpdateSelectedNotesVelocity(),
  }
}

// atoms
const openVelocityDialogAtom = atom<boolean>(false)
