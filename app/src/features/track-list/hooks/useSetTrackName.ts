import type { TrackId } from "@signal-app/core"
import { useHistory } from "../../../hooks/useHistory"
import { useTrack } from "../../../hooks/useTrack"

export const useSetTrackName = (trackId: TrackId) => {
  "use memo"
  const { setName } = useTrack(trackId)
  const { pushHistory } = useHistory()

  return (name: string) => {
    pushHistory()
    setName(name)
  }
}
