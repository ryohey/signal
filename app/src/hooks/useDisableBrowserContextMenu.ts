import { useEffect } from "react"

export function useDisableBrowserContextMenu() {
  "use memo"
  useEffect(() => {
    document.oncontextmenu = (e) => e.preventDefault()

    return () => {
      document.oncontextmenu = null
    }
  }, [])
}
