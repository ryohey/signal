import { NoteNumber } from "@signal-app/core"
import type { NoteEvent } from "@signal-app/pianoroll-editor"
import type { PointerDownHandler } from "../../../gesture/PointerDownHandler"
import { observeDrag } from "../../../helpers/observeDrag"
import { useHistory } from "../../../hooks/useHistory"
import { usePreviewNote } from "../../../hooks/usePreviewNote"
import { useQuantizer } from "../../../hooks/useQuantizer"
import { getDraggedKeys, withMovedEnd } from "../helpers/noteLength"
import { useSelectNote } from "../hooks/selection"
import { useFindNote } from "../hooks/useFindNote"
import { useIsRhythmTrack } from "../hooks/useIsRhythmTrack"
import { useNoteCoordTransform } from "../hooks/useNoteCoordTransform"
import { usePianoRoll } from "../hooks/usePianoRoll"
import { usePianoRollEditor } from "../hooks/usePianoRollEditor"
import { useCreateNoteGesture } from "./useCreateNoteGesture"
import { useDragNoteCenterGesture } from "./useDragNoteEdgeGesture"

// The shortest length without a grid
const MIN_DURATION = 10

export const useMinDuration = () => {
  const { isQuantizeEnabled, quantizeUnit } = useQuantizer()
  return isQuantizeEnabled ? quantizeUnit : MIN_DURATION
}

/**
 * The pencil of the phone layout. A finger puts a note down, or takes the one
 * under it, and then drags its length and its pitch until it lets go.
 */
export const useDrawNoteGesture = (): PointerDownHandler => {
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
  const moveDrumGesture = useDragNoteCenterGesture()

  const dragNote = (e: PointerEvent, note: NoteEvent, isNew: boolean) => {
    let current = note
    let isInHistory = isNew
    let draggedKeys = 0

    selectNote(note.id)
    previewNoteOn(note.noteNumber)

    observeDrag(e, {
      onMouseMove: (_e, delta) => {
        const length = withMovedEnd(note, transform.getTick(delta.x), {
          quantizeRound,
          minDuration,
        })
        draggedKeys = getDraggedKeys(
          draggedKeys,
          transform.getDeltaNoteNumber(delta.y),
        )
        const noteNumber = NoteNumber.clamp(note.noteNumber + draggedKeys)
        const isPitchChanged = noteNumber !== current.noteNumber

        if (!isPitchChanged && length.duration === current.duration) {
          return
        }
        if (!isInHistory) {
          isInHistory = true
          pushHistory()
        }
        current = { ...note, ...length, noteNumber }
        pianoRollEditor.updateNote(current)
        if (isPitchChanged) {
          previewNoteOn(noteNumber)
        }
      },
      onMouseUp: () => {
        previewNoteOff()
        if (current.duration !== note.duration) {
          setLastNoteDuration(current.duration)
        }
      },
    })
  }

  // Notes of drums have no length to drag, so they move instead
  const createNoteGesture = useCreateNoteGesture(
    isRhythmTrack ? moveDrumGesture : (e, note) => dragNote(e, note, true),
  )

  return (e) => {
    if (e.button !== 0) {
      return
    }
    const note = findNote(getLocal(e))
    if (note === undefined) {
      createNoteGesture(e)
    } else if (isRhythmTrack) {
      moveDrumGesture(e, note)
    } else {
      dragNote(e, note, false)
    }
  }
}
