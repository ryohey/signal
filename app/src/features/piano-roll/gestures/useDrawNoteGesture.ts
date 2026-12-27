import { NoteNumber } from "@signal-app/core"
import type { NoteEvent } from "@signal-app/pianoroll-editor"
import { useRef } from "react"
import type { PointerDownHandler } from "../../../gesture/PointerDownHandler"
import { observeDrag } from "../../../helpers/observeDrag"
import { useHistory } from "../../../hooks/useHistory"
import { usePreviewNote } from "../../../hooks/usePreviewNote"
import { useQuantizer } from "../../../hooks/useQuantizer"
import {
  getDraggedKeys,
  withMovedEnd,
  withMovedStart,
} from "../helpers/noteLength"
import { useSelectNote } from "../hooks/selection"
import { useFindNote } from "../hooks/useFindNote"
import { useIsRhythmTrack } from "../hooks/useIsRhythmTrack"
import { useNoteCoordTransform } from "../hooks/useNoteCoordTransform"
import { usePianoRoll } from "../hooks/usePianoRoll"
import { usePianoRollEditor } from "../hooks/usePianoRollEditor"
import { useCreateNoteGesture } from "./useCreateNoteGesture"

// The shortest length without a grid
const MIN_DURATION = 10

// In milliseconds. A touch that takes longer is not a tap.
const TAP_DURATION = 300
const DOUBLE_TAP_INTERVAL = 400

export const useMinDuration = () => {
  const { isQuantizeEnabled, quantizeUnit } = useQuantizer()
  return isQuantizeEnabled ? quantizeUnit : MIN_DURATION
}

/**
 * The pencil of the phone layout. A finger puts a note down, and then drags its
 * length and its pitch until it lets go. A note that is already there moves, and
 * keeps its length. A double tap removes it.
 */
export const useDrawNoteGesture = (): PointerDownHandler => {
  const { selectedTrackId, setLastNoteDuration, resetSelection } =
    usePianoRoll()
  const { transform, getLocal } = useNoteCoordTransform()
  const { quantizeRound } = useQuantizer()
  const minDuration = useMinDuration()
  const isRhythmTrack = useIsRhythmTrack()
  const { pushHistory } = useHistory()
  const { previewNoteOn, previewNoteOff } = usePreviewNote(selectedTrackId)
  const pianoRollEditor = usePianoRollEditor()
  const selectNote = useSelectNote()
  const findNote = useFindNote()
  const lastTap = useRef({ noteId: -1, time: 0 })

  const removeNote = (note: NoteEvent) => {
    pushHistory()
    pianoRollEditor.removeNotes([note.id])
    resetSelection()
  }

  const dragNote = (e: PointerEvent, note: NoteEvent, isNew: boolean) => {
    let current = note
    let isInHistory = isNew
    let draggedKeys = 0
    // Notes of drums have no visible length
    const dragTime = isNew && !isRhythmTrack ? withMovedEnd : withMovedStart

    selectNote(note.id)
    previewNoteOn(note.noteNumber)

    observeDrag(e, {
      onMouseMove: (_e, delta) => {
        const { tick, duration } = dragTime(note, transform.getTick(delta.x), {
          quantizeRound,
          minDuration,
        })
        draggedKeys = getDraggedKeys(
          draggedKeys,
          transform.getDeltaNoteNumber(delta.y),
        )
        const noteNumber = NoteNumber.clamp(note.noteNumber + draggedKeys)
        const isPitchChanged = noteNumber !== current.noteNumber

        if (
          !isPitchChanged &&
          tick === current.tick &&
          duration === current.duration
        ) {
          return
        }
        if (!isInHistory) {
          isInHistory = true
          pushHistory()
        }
        current = { ...note, tick, duration, noteNumber }
        pianoRollEditor.updateNote(current)
        if (isPitchChanged) {
          previewNoteOn(noteNumber)
        }
      },
      onMouseUp: (up) => {
        previewNoteOff()
        if (current.duration !== note.duration) {
          setLastNoteDuration(current.duration)
        }

        // The tap that puts a note down is not the first of two that remove it
        const isTap =
          !isNew &&
          current === note &&
          up.timeStamp - e.timeStamp < TAP_DURATION
        const { noteId, time } = lastTap.current
        lastTap.current = { noteId: isTap ? note.id : -1, time: up.timeStamp }

        if (
          isTap &&
          noteId === note.id &&
          e.timeStamp - time < DOUBLE_TAP_INTERVAL
        ) {
          removeNote(note)
        }
      },
    })
  }

  const createNoteGesture = useCreateNoteGesture((e, note) =>
    dragNote(e, note, true),
  )

  return (e) => {
    if (e.button !== 0) {
      return
    }
    const note = findNote(getLocal(e))
    if (note === undefined) {
      createNoteGesture(e)
    } else {
      dragNote(e, note, false)
    }
  }
}
