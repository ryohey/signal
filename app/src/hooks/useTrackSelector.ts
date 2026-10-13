import type { Track, TrackId } from "@signal-app/core"
import { combineSubscription, switchSubscription } from "@signal-app/observable"
import { useSyncExternalStore } from "react"
import type { NotCoreObject } from "../types"
import { useStores } from "./useStores"

// Selector must be pure and return a stable value (compared with Object.is).
// Returns undefined while the track does not exist.
export function useTrackSelector<T>(
  trackId: TrackId,
  selector: (track: Track) => NotCoreObject<T>,
): T | undefined {
  const { songStore } = useStores()

  // Re-subscribes to the track when the song or its track list changes
  const subscribe = (listener: () => void) =>
    combineSubscription([
      songStore.subscribeTracks,
      switchSubscription(
        songStore.subscribeTracks,
        () => songStore.song.getTrack(trackId)?.subscribe,
      ),
    ])(listener)

  return useSyncExternalStore(subscribe, () => {
    const track = songStore.song.getTrack(trackId)
    return track === undefined ? undefined : selector(track)
  })
}
