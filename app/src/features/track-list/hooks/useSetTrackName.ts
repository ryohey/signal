import type { TrackId } from "@signal-app/core"
import { useHistory } from "../../../hooks/useHistory"
import { useTrackCallback } from "../../../hooks/useTrackCallback"

export const useSetTrackName = (trackId: TrackId) => {
  const setName = useTrackCallback(trackId, (track, name: string) =>
    track.setName(name),
  )
  const { pushHistory } = useHistory()

  return (name: string) => {
    pushHistory()
    setName(name)
  }
}
