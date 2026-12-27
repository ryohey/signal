import type { PointerDownHandler } from "../../../gesture/PointerDownHandler"
import { observeDrag } from "../../../helpers/observeDrag"
import { useHistory } from "../../../hooks/useHistory"
import { usePreviewNote } from "../../../hooks/usePreviewNote"
import { useQuantizer } from "../../../hooks/useQuantizer"
import { extended } from "../helpers/noteLength"
import { useSelectNote } from "../hooks/selection"
import { useFindNote } from "../hooks/useFindNote"
import { useIsRhythmTrack } from "../hooks/useIsRhythmTrack"
import { useNoteCoordTransform } from "../hooks/useNoteCoordTransform"
import { usePianoRoll } from "../hooks/usePianoRoll"
import { usePianoRollEditor } from "../hooks/usePianoRollEditor"
import { useMinDuration } from "./useDrawNoteGesture"

// There is nothing else to hit with this tool
const TOUCH_SLOP = 12

/**
 * The resize tool of the phone layout. The whole note is the handle: a drag to
 * the right moves its right end, a drag to the left its left end.
 */
export const useExtendNoteGesture = (): PointerDownHandler => {
  const { selectedTrackId, setLastNoteDuration } = usePianoRoll()
  const { transform, getLocal } = useNoteCoordTransform()
  const { quantizeRound } = useQuantizer()
  const minDuration = useMinDuration()
  const isRhythmTrack = useIsRhythmTrack()
  const { pushHistory } = useHistory()
  const { previewNoteOn, previewNoteOff } = usePreviewNote(selectedTrackId)
  const pianoRollEditor = usePianoRollEditor()
  const selectNote = useSelectNote()
  const findNote = useFindNote()

  return (e) => {
    const note = findNote(getLocal(e), TOUCH_SLOP)
    if (e.button !== 0 || note === undefined || isRhythmTrack) {
      return
    }
    let current = note
    let isInHistory = false

    selectNote(note.id)
    previewNoteOn(note.noteNumber)

    observeDrag(e, {
      onMouseMove: (_e, delta) => {
        const length = extended(note, transform.getTick(delta.x), {
          quantizeRound,
          minDuration,
        })
        if (
          length.tick === current.tick &&
          length.duration === current.duration
        ) {
          return
        }
        if (!isInHistory) {
          isInHistory = true
          pushHistory()
        }
        current = { ...note, ...length }
        pianoRollEditor.updateNote(current)
      },
      onMouseUp: () => {
        previewNoteOff()
        if (current.duration !== note.duration) {
          setLastNoteDuration(current.duration)
        }
      },
    })
  }
}
