import type { Song } from "@signal-app/core"
import { useSyncExternalStore } from "react"
import type { NotCoreObject } from "../types"
import { useStores } from "./useStores"

// Selector must be pure and return a stable value (compared with Object.is).
export function useSongSelector<T>(
  selector: (song: Song) => NotCoreObject<T>,
): T {
  const { songStore } = useStores()
  return useSyncExternalStore(songStore.subscribeSong, () =>
    selector(songStore.song),
  )
}
