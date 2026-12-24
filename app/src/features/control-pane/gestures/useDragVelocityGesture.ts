import type { NoteVelocity } from "@signal-app/velocity-editor"
import type { PointerDownHandler } from "../../../gesture/PointerDownHandler"
import { getClientPos, getOffsetPos } from "../../../helpers/mouseEvent"
import { observeDrag } from "../../../helpers/observeDrag"
import { useHistory } from "../../../hooks/useHistory"
import { usePianoRoll } from "../../piano-roll/hooks/usePianoRoll"
import type { VelocityTransform } from "../entities/VelocityTransform"
import { useVelocityEditor } from "../hooks/useVelocityEditor"

const clampVelocity = (velocity: number): number =>
  Math.min(127, Math.max(1, velocity))

// Shift every base velocity by `delta`, clamped to the MIDI velocity range.
// Because the result is always computed from the drag-start values, moving
// back towards the start restores the original relative differences.
export const applyVelocityDelta = (
  baseVelocities: readonly NoteVelocity[],
  delta: number,
): NoteVelocity[] =>
  baseVelocities.map(({ id, velocity }) => ({
    id,
    velocity: clampVelocity(velocity + delta),
  }))

export const useDragVelocityGesture = (
  velocityTransform: VelocityTransform,
): PointerDownHandler<[number]> => {
  const { selectedNoteIds, setNewNoteVelocity } = usePianoRoll()
  const velocityEditor = useVelocityEditor()
  const { pushHistory } = useHistory()

  return (e: PointerEvent, noteId: number) => {
    const startY = getClientPos(e).y - getOffsetPos(e).y
    const calcValue = (e: PointerEvent) => {
      const offsetY = getClientPos(e).y - startY
      return velocityTransform.getVelocity(offsetY)
    }

    // Dragging a note that belongs to a multi-note selection moves the
    // whole selection by the same relative delta; any other drag sets the
    // dragged note to the height of the pointer.
    const baseVelocities =
      selectedNoteIds.length > 1 && selectedNoteIds.includes(noteId)
        ? velocityEditor.getVelocities(selectedNoteIds)
        : null
    const startValue = calcValue(e)

    const changeVelocity = (e: PointerEvent) => {
      const value = calcValue(e)
      if (baseVelocities === null) {
        velocityEditor.setVelocity([noteId], value)
        setNewNoteVelocity(value)
        return
      }
      const velocities = applyVelocityDelta(baseVelocities, value - startValue)
      velocityEditor.setVelocities(velocities)
      setNewNoteVelocity(
        velocities.find(({ id }) => id === noteId)?.velocity ?? value,
      )
    }

    e.stopPropagation()

    // The whole drag is one step for undo
    pushHistory()
    changeVelocity(e)

    observeDrag(e, { onMouseMove: changeVelocity })
  }
}
