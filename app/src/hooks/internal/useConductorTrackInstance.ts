import type { Track } from "@signal-app/core"
import { useSyncExternalStore } from "react"
import { songStore } from "../../services/services"

// Internal: only for building editor facades and event subscriptions.
export function useConductorTrackInstance(): Track | undefined {
  return useSyncExternalStore(
    songStore.subscribeSong,
    () => songStore.song.conductorTrack,
  )
}
