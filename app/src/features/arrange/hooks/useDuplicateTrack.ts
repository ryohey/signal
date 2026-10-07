import type { TrackId } from "@signal-app/core"
import { useHistory } from "../../../hooks/useHistory"
import { useSong } from "../../../hooks/useSong"

export const useDuplicateTrack = () => {
  "use memo"
  const { pushHistory } = useHistory()
  const { duplicateTrack } = useSong()

  return (trackId: TrackId) => {
    pushHistory()
    duplicateTrack(trackId)
  }
}
