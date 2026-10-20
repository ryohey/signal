import type { TrackId } from "@signal-app/core"
import { combineSubscription, switchSubscription } from "@signal-app/observable"
import { useSyncExternalStore } from "react"
import { songStore } from "../services/services"
import { useStores } from "./useStores"

// Program number of the track at the current playback position.
// Re-renders only when the number changes, not on every position update.
export function useTrackProgramNumber(trackId: TrackId): number {
  const { player } = useStores()

  const subscribe = (listener: () => void) =>
    combineSubscription([
      player.onPositionChanged.subscribe,
      songStore.subscribeTracks,
      switchSubscription(
        songStore.subscribeTracks,
        () =>
          songStore.song.getTrack(trackId)?.onProgramChangeEventsChanged
            .subscribe,
      ),
    ])(listener)

  const getSnapshot = () =>
    songStore.song.getTrack(trackId)?.getProgramNumberAt(player.position) ?? 0

  return useSyncExternalStore(subscribe, getSnapshot)
}
