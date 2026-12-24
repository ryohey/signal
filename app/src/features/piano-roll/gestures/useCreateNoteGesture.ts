import { NoteNumber } from "@signal-app/core"
import type { PointerDownHandler } from "../../../gesture/PointerDownHandler"
import { useHistory } from "../../../hooks/useHistory"
import { useQuantizer } from "../../../hooks/useQuantizer"
import { useSongSelector } from "../../../hooks/useSongSelector"
import { useTrackSelector } from "../../../hooks/useTrackSelector"
import { useIsRhythmTrack } from "../hooks/useIsRhythmTrack"
import { useNoteCoordTransform } from "../hooks/useNoteCoordTransform"
import { usePianoRoll } from "../hooks/usePianoRoll"
import { usePianoRollEditor } from "../hooks/usePianoRollEditor"
import { useDragNoteCenterGesture } from "./useDragNoteEdgeGesture"

export const useCreateNoteGesture = (): PointerDownHandler => {
  const { selectedTrackId, newNoteVelocity, lastNoteDuration } = usePianoRoll()
  const { transform, getLocal } = useNoteCoordTransform()
  const { quantizeRound, quantizeFloor, quantizeUnit } = useQuantizer()
  const channel = useTrackSelector(selectedTrackId, (track) => track.channel)
  const isRhythmTrack = useIsRhythmTrack()
  const pianoRollEditor = usePianoRollEditor()
  const timebase = useSongSelector((song) => song.timebase)
  const { pushHistory } = useHistory()
  const dragNoteCenterAction = useDragNoteCenterGesture()

  return (e) => {
    if (e.shiftKey) {
      return
    }

    const local = getLocal(e)
    const { tick, noteNumber } = transform.getNotePoint(local)

    if (channel === undefined || !NoteNumber.isValid(noteNumber)) {
      return
    }

    pushHistory()

    const quantizedTick = isRhythmTrack
      ? quantizeRound(tick)
      : quantizeFloor(tick)

    const duration = isRhythmTrack
      ? timebase / 8 // 32th note in the rhythm track
      : (lastNoteDuration ?? quantizeUnit)

    const note = pianoRollEditor.addNote({
      noteNumber: noteNumber,
      tick: quantizedTick,
      velocity: newNoteVelocity,
      duration,
    })

    if (note === undefined) {
      return
    }

    dragNoteCenterAction(e, note)
  }
}
