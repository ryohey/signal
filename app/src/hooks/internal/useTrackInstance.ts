import type { Track, TrackId } from "@signal-app/core"
import { useSyncExternalStore } from "react"
import { songStore } from "../../services/services"

// Internal: only for building editor facades and event subscriptions.
// Components read values with useTrackSelector instead.
export function useTrackInstance(trackId: TrackId): Track | undefined {
  return useSyncExternalStore(songStore.subscribeTracks, () =>
    songStore.song.getTrack(trackId),
  )
}
