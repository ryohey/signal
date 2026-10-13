import { useSyncExternalStore } from "react"
import { useStores } from "../../../hooks/useStores"

export function useIsMetronomeEnabled() {
  const { synthGroup } = useStores()
  return useSyncExternalStore(
    synthGroup.onIsMetronomeEnabledChanged.subscribe,
    () => synthGroup.isMetronomeEnabled,
  )
}
