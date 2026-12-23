import { useSyncExternalStore } from "react"
import { useStores } from "./useStores.js"

export function useIsPlaying() {
  const { player } = useStores()
  return useSyncExternalStore(
    player.onIsPlayingChanged.subscribe,
    () => player.isPlaying,
  )
}
