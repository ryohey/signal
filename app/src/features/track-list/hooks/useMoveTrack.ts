import type { TrackId } from "@signal-app/core"
import { useHistory } from "../../../hooks/useHistory"
import { useSongCallback } from "../../../hooks/useSongCallback"

export function useMoveTrack() {
  const { pushHistory } = useHistory()
  const moveTrack = useSongCallback((song, id: TrackId, overId: TrackId) =>
    song.moveTrack(id, overId),
  )

  return (id: TrackId, overId: TrackId) => {
    pushHistory()
    moveTrack(id, overId)
  }
}
