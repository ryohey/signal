import { programChangeMidiEvent, type TrackId } from "@signal-app/core"
import { useHistory } from "../../../hooks/useHistory"
import { usePlayer } from "../../../hooks/usePlayer"
import { usePlayerCallback } from "../../../hooks/usePlayerCallback"
import { useTrackCallback } from "../../../hooks/useTrackCallback"
import { useTrackSelector } from "../../../hooks/useTrackSelector"

export const useSetTrackInstrument = (trackId: TrackId, eventId?: number) => {
  const { sendEvent } = usePlayer()
  const getPosition = usePlayerCallback((player) => player.position)
  const { pushHistory } = useHistory()
  const channel = useTrackSelector(trackId, (track) => track.channel)
  const setProgramNumberAt = useTrackCallback(
    trackId,
    (track, tick: number, programNumber: number) =>
      track.setProgramNumberAt(tick, programNumber),
  )
  const setProgramNumberById = useTrackCallback(
    trackId,
    (track, eventId: number, programNumber: number) =>
      track.setProgramNumberById(eventId, programNumber),
  )
  const hasProgramChangeEventAfter = useTrackCallback(
    trackId,
    (track, tick: number) => track.hasProgramChangeEventAfter(tick),
  )

  return (programNumber: number) => {
    const position = getPosition()
    pushHistory()

    const targetEvent =
      eventId === undefined
        ? setProgramNumberAt(position, programNumber)
        : setProgramNumberById(eventId, programNumber)

    if (!targetEvent) {
      return
    }

    const tick = targetEvent.tick

    // If the player position is after the insertion position and there are no other program change events, reflect immediately
    if (channel !== undefined && position >= tick) {
      const hasOtherProgramChangeEvents =
        hasProgramChangeEventAfter(tick) ?? false
      if (!hasOtherProgramChangeEvents) {
        sendEvent(programChangeMidiEvent(0, channel, programNumber))
      }
    }
  }
}
