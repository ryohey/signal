import { programChangeMidiEvent, type TrackId } from "@signal-app/core"
import { useHistory } from "../../../hooks/useHistory"
import { usePlayer } from "../../../hooks/usePlayer"
import { useTrackCallback } from "../../../hooks/useTrackCallback"
import { useTrackSelector } from "../../../hooks/useTrackSelector"

export const useInsertTrackInstrument = (trackId: TrackId) => {
  const { sendEvent } = usePlayer()
  const { pushHistory } = useHistory()
  const channel = useTrackSelector(trackId, (track) => track.channel)
  const insertProgramChangeAt = useTrackCallback(
    trackId,
    (track, tick: number, programNumber: number) =>
      track.insertProgramChangeAt(tick, programNumber),
  )

  return (programNumber: number, tick: number) => {
    if (channel === undefined) {
      return
    }
    pushHistory()
    insertProgramChangeAt(tick, programNumber)
    sendEvent(programChangeMidiEvent(0, channel, programNumber))
  }
}
