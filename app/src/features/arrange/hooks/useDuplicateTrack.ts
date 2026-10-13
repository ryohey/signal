import type { TrackId } from "@signal-app/core"
import { useHistory } from "../../../hooks/useHistory"
import { useSongCallback } from "../../../hooks/useSongCallback"

export const useDuplicateTrack = () => {
  const { pushHistory } = useHistory()
  const duplicateTrack = useSongCallback((song, trackId: TrackId) => {
    song.duplicateTrack(trackId)
  })

  return (trackId: TrackId) => {
    pushHistory()
    duplicateTrack(trackId)
  }
}
