import type { Song } from "@signal-app/core"
import { useSyncExternalStore } from "react"
import { songStore } from "../services/services"
import type { NotCoreObject } from "../types"

// Selector must be pure and return a stable value (compared with Object.is).
export function useSongSelector<T>(
  selector: (song: Song) => NotCoreObject<T>,
): T {
  return useSyncExternalStore(songStore.subscribeSong, () =>
    selector(songStore.song),
  )
}
