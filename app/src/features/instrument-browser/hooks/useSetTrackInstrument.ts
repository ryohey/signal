import { type Patch, patchMidiEvents, type TrackId } from "@signal-app/core"
import { useHistory } from "../../../hooks/useHistory"
import { usePlayer } from "../../../hooks/usePlayer"
import { useTrackCallback } from "../../../hooks/useTrackCallback"
import { useTrackSelector } from "../../../hooks/useTrackSelector"

export const useSetTrackInstrument = (trackId: TrackId, eventId?: number) => {
  const { sendEvent, getPosition } = usePlayer()
  const { pushHistory } = useHistory()
  const channel = useTrackSelector(trackId, (track) => track.channel)
  const setPatchAt = useTrackCallback(
    trackId,
    (track, tick: number, patch: Patch) => track.setPatchAt(tick, patch),
  )
  const setPatchById = useTrackCallback(
    trackId,
    (track, eventId: number, patch: Patch) =>
      track.setPatchById(eventId, patch),
  )
  const hasProgramChangeEventAfter = useTrackCallback(
    trackId,
    (track, tick: number) => track.hasProgramChangeEventAfter(tick),
  )

  return (patch: Patch) => {
    const position = getPosition()
    pushHistory()

    const targetEvent =
      eventId === undefined
        ? setPatchAt(position, patch)
        : setPatchById(eventId, patch)

    if (!targetEvent) {
      return
    }

    const tick = targetEvent.tick

    // If the player position is after the insertion position and there are no other program change events, reflect immediately
    if (channel !== undefined && position >= tick) {
      const hasOtherProgramChangeEvents =
        hasProgramChangeEventAfter(tick) ?? false
      if (!hasOtherProgramChangeEvents) {
        patchMidiEvents(0, channel, patch).forEach((e) => sendEvent(e))
      }
    }
  }
}
