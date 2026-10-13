import type { Song } from "@signal-app/core"
import { useSyncExternalStore } from "react"
import { useStores } from "../useStores"

// Internal: only for building editor facades and event subscriptions.
// Components read values with useSongSelector instead.
export function useSongInstance(): Song {
  const { songStore } = useStores()
  return useSyncExternalStore(
    songStore.onSongChanged.subscribe,
    () => songStore.song,
  )
}
