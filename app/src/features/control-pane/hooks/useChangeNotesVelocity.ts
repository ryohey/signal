import type { NoteVelocity } from "@signal-app/velocity-editor"
import { useCallback } from "react"
import { useHistory } from "../../../hooks/useHistory"
import { usePianoRoll } from "../../piano-roll/hooks/usePianoRoll"
import { useVelocityEditor } from "./useVelocityEditor"

// Velocity writes for the velocity lane drag gesture. History is pushed by
// the caller exactly once per gesture (see useDragVelocityGesture); the
// setters here only apply values, so a single drag does not flood the undo
// stack with one entry per mousemove.
export const useChangeNotesVelocity = () => {
  const { setNewNoteVelocity } = usePianoRoll()
  const velocityEditor = useVelocityEditor()
  const { pushHistory } = useHistory()

  const setVelocity = useCallback(
    (noteIds: readonly number[], velocity: number) => {
      velocityEditor.setVelocity(noteIds, velocity)
      setNewNoteVelocity(velocity)
    },
    [velocityEditor, setNewNoteVelocity],
  )

  const setVelocities = useCallback(
    (items: readonly NoteVelocity[], draggedVelocity: number) => {
      velocityEditor.setVelocities(items)
      setNewNoteVelocity(draggedVelocity)
    },
    [velocityEditor, setNewNoteVelocity],
  )

  return {
    pushHistory,
    getVelocities: velocityEditor.getVelocities,
    setVelocity,
    setVelocities,
  }
}
