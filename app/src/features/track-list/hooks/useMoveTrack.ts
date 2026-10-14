import type { TrackId } from "@signal-app/core"
import { useSongCallback } from "../../../hooks/useSongCallback"

export const useMoveTrack = () =>
  useSongCallback((song, id: TrackId, overId: TrackId) =>
    song.moveTrack(id, overId),
  )
