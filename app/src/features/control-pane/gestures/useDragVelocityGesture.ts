import { useCallback } from "react"
import type { MouseDownHandler } from "../../../gesture/MouseGesture"
import { observeDrag } from "../../../helpers/observeDrag"
import { useHistory } from "../../../hooks/useHistory"
import { usePianoRoll } from "../../piano-roll/hooks/usePianoRoll"
import type { VelocityTransform } from "../entities/VelocityTransform"
import { useVelocityEditor } from "../hooks/useVelocityEditor"

export const useDragVelocityGesture = (
  velocityTransform: VelocityTransform,
): MouseDownHandler<[number]> => {
  const { selectedNoteIds, setNewNoteVelocity } = usePianoRoll()
  const velocityEditor = useVelocityEditor()
  const { pushHistory } = useHistory()

  return useCallback(
    (e: MouseEvent, noteId: number) => {
      const startY = e.clientY - e.offsetY
      const calcValue = (e: MouseEvent) => {
        const offsetY = e.clientY - startY
        return velocityTransform.getVelocity(offsetY)
      }

      e.stopPropagation()
      pushHistory()

      if (!selectedNoteIds.includes(noteId) || selectedNoteIds.length === 1) {
        const setVelocity = (velocity: number) => {
          velocityEditor.setVelocity([noteId], velocity)
          setNewNoteVelocity(velocity)
        }
        setVelocity(calcValue(e))
        observeDrag({
          onMouseMove: (e) => setVelocity(calcValue(e)),
        })
        return
      }

      // Move every selected note by the drag amount, keeping their spacing
      const initialItems = velocityEditor.getVelocities(selectedNoteIds)
      const startValue = calcValue(e)
      observeDrag({
        onMouseMove: (e) => {
          const delta = calcValue(e) - startValue
          velocityEditor.setVelocities(
            initialItems.map(({ id, velocity }) => ({
              id,
              velocity: Math.max(1, Math.min(127, velocity + delta)),
            })),
          )
        },
      })
    },
    [
      pushHistory,
      selectedNoteIds,
      setNewNoteVelocity,
      velocityEditor,
      velocityTransform,
    ],
  )
}
