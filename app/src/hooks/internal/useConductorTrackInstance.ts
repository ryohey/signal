import type { Track } from "@signal-app/core"
import { useSyncExternalStore } from "react"
import { useStores } from "../useStores"

// Internal: only for building editor facades and event subscriptions.
export function useConductorTrackInstance(): Track | undefined {
  const { songStore } = useStores()
  return useSyncExternalStore(
    songStore.subscribeSong,
    () => songStore.song.conductorTrack,
  )
}
