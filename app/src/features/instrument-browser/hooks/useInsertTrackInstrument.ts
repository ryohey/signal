import { type Patch, patchMidiEvents, type TrackId } from "@signal-app/core"
import { useHistory } from "../../../hooks/useHistory"
import { usePlayer } from "../../../hooks/usePlayer"
import { useTrackCallback } from "../../../hooks/useTrackCallback"
import { useTrackSelector } from "../../../hooks/useTrackSelector"

export const useInsertTrackInstrument = (trackId: TrackId) => {
  const { sendEvent } = usePlayer()
  const { pushHistory } = useHistory()
  const trackChannel = useTrackSelector(trackId, (track) => track.channel)
  const insertPatchAt = useTrackCallback(
    trackId,
    (track, tick: number, patch: Patch, channel: number) => {
      track.channel = channel
      track.insertPatchAt(tick, patch)
    },
  )

  // Moves the track to `channel` in the same step for undo
  return (patch: Patch, tick: number, channel = trackChannel) => {
    if (channel === undefined) {
      return
    }
    pushHistory()
    insertPatchAt(tick, patch, channel)
    patchMidiEvents(0, channel, patch).forEach((e) => sendEvent(e))
  }
}
