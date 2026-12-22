import { type Patch, patchMidiEvents, type TrackId } from "@signal-app/core"
import { useHistory } from "../../../hooks/useHistory"
import { usePlayer } from "../../../hooks/usePlayer"
import { useTrackCallback } from "../../../hooks/useTrackCallback"
import { useTrackSelector } from "../../../hooks/useTrackSelector"

export const useInsertTrackInstrument = (trackId: TrackId) => {
  const { sendEvent } = usePlayer()
  const { pushHistory } = useHistory()
  const channel = useTrackSelector(trackId, (track) => track.channel)
  const insertPatchAt = useTrackCallback(
    trackId,
    (track, tick: number, patch: Patch) => track.insertPatchAt(tick, patch),
  )

  return (patch: Patch, tick: number) => {
    if (channel === undefined) {
      return
    }
    pushHistory()
    insertPatchAt(tick, patch)
    patchMidiEvents(0, channel, patch).forEach((e) => sendEvent(e))
  }
}
