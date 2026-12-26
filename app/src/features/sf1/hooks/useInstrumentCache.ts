import { useToast } from "dialog-hooks"
import { useEffect, useEffectEvent, useState } from "react"
import { useLocalization } from "../../../localize/useLocalization"
import type { CachedInstrument } from "../../../services/InstrumentCache"
import { instrumentCache } from "../../../services/services"

/** The downloaded instruments, read when the component is mounted */
export const useInstrumentCache = () => {
  // null while loading
  const [items, setItems] = useState<readonly CachedInstrument[] | null>(null)
  const toast = useToast()
  const localized = useLocalization()

  const attempt = async (action: () => Promise<void>) => {
    try {
      await action()
    } catch (e) {
      console.warn("Failed to access the cached sf1 instruments", e)
      toast.error(localized["sf1-cache-failed"])
    }
  }

  const refresh = async () => setItems(await instrumentCache.list())

  const onMount = useEffectEvent(() =>
    attempt(async () => {
      try {
        await refresh()
      } catch (e) {
        setItems([])
        throw e
      }
    }),
  )
  useEffect(() => {
    onMount()
  }, [])

  return {
    items,
    remove: (hashes: readonly string[]) =>
      attempt(async () => {
        await instrumentCache.delete(hashes)
        await refresh()
      }),
    // Only in the desktop app, where they are files
    showInFolder: (sha256?: string) =>
      attempt(() => window.electronAPI.showCachedInstrument(sha256)),
  }
}
