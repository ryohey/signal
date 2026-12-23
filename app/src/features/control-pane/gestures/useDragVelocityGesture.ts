import type { NoteVelocity } from "@signal-app/velocity-editor"
import { useCallback } from "react"
import type { MouseDownHandler } from "../../../gesture/MouseGesture"
import { observeDrag } from "../../../helpers/observeDrag"
import { usePianoRoll } from "../../piano-roll/hooks/usePianoRoll"
import type { VelocityTransform } from "../entities/VelocityTransform"
import { useChangeNotesVelocity } from "../hooks/useChangeNotesVelocity"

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
): MouseDownHandler<[number]> => {
  const { selectedNoteIds } = usePianoRoll()
  const { pushHistory, getVelocities, setVelocity, setVelocities } =
    useChangeNotesVelocity()

  return useCallback(
    (e: MouseEvent, noteId: number) => {
      const startY = e.clientY - e.offsetY
      const calcValue = (e: MouseEvent) => {
        const offsetY = e.clientY - startY
        return velocityTransform.getVelocity(offsetY)
      }

      // Dragging a note that belongs to a multi-note selection moves the
      // whole selection by the same relative delta; any other drag keeps
      // the original behavior of setting the dragged note absolutely.
      const baseVelocities =
        selectedNoteIds.length > 1 && selectedNoteIds.includes(noteId)
          ? getVelocities(selectedNoteIds)
          : null
      const startValue = calcValue(e)

      e.stopPropagation()
      // One history entry per drag, taken before the first change.
      pushHistory()

      const applyVelocity = (e: MouseEvent) => {
        const value = calcValue(e)
        if (baseVelocities !== null) {
          const items = applyVelocityDelta(baseVelocities, value - startValue)
          const draggedVelocity =
            items.find((item) => item.id === noteId)?.velocity ?? value
          setVelocities(items, draggedVelocity)
        } else {
          setVelocity([noteId], value)
        }
      }

      applyVelocity(e)

      observeDrag({
        onMouseMove: (e) => applyVelocity(e),
      })
    },
    [
      getVelocities,
      pushHistory,
      selectedNoteIds,
      setVelocities,
      setVelocity,
      velocityTransform,
    ],
  )
}
