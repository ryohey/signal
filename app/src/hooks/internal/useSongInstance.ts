import type { Song } from "@signal-app/core"
import { useSyncExternalStore } from "react"
import { songStore } from "../../services/services"

// Internal: only for building editor facades and event subscriptions.
// Components read values with useSongSelector instead.
export function useSongInstance(): Song {
  return useSyncExternalStore(
    songStore.onSongChanged.subscribe,
    () => songStore.song,
  )
}
