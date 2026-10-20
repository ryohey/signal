import { useSyncExternalStore } from "react"
import { synthGroup } from "../../../services/services"

export function useIsMetronomeEnabled() {
  return useSyncExternalStore(
    synthGroup.onIsMetronomeEnabledChanged.subscribe,
    () => synthGroup.isMetronomeEnabled,
  )
}
