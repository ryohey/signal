import { useEffect } from "react"
import { Layout } from "../../../Constants"
import { useIsCompact } from "../../../hooks/useIsCompact"
import { useKeyScroll } from "./useKeyScroll"

/** Zooms in on a phone, until a finger can hit a single key. */
export const useCompactKeyHeight = () => {
  const isCompact = useIsCompact()
  const { setScaleY } = useKeyScroll()

  useEffect(() => {
    if (!isCompact) {
      return
    }
    setScaleY(Layout.compactKeyHeight / Layout.keyHeight)
    return () => setScaleY(1)
  }, [isCompact, setScaleY])
}
