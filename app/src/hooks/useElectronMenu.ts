import { isRunningInElectron } from "@signal-app/core"
import { useEffect, useEffectEvent } from "react"

const menuItems = [
  "onDuplicate",
  "onDelete",
  "onSelectAll",
  "onSelectNextNote",
  "onSelectPreviousNote",
  "onTransposeUpOctave",
  "onTransposeDownOctave",
  "onTranspose",
  "onQuantize",
  "onHumanize",
  "onVelocity",
] as const

type MenuItem = (typeof menuItems)[number]

// Handles the items of the Edit menu of the desktop app while the caller is
// on the screen
export function useElectronMenu(
  handlers: Partial<Record<MenuItem, () => void>>,
) {
  const onSelect = useEffectEvent((item: MenuItem) => handlers[item]?.())

  useEffect(() => {
    if (!isRunningInElectron()) {
      return
    }
    const unsubscribes = menuItems.map((item) =>
      window.electronAPI[item](() => onSelect(item)),
    )
    return () => {
      for (const unsubscribe of unsubscribes) {
        unsubscribe()
      }
    }
  }, [])
}
