import { isRunningInElectron } from "@signal-app/core"
import { useSyncExternalStore } from "react"

// The layout is not finished yet, so it only shows with ?compact in the address
const isAvailable =
  !isRunningInElectron() &&
  new URL(window.location.href).searchParams.has("compact")

const createMediaQueryHook = (query: string) => {
  const subscribe = (onChange: () => void) => {
    const media = window.matchMedia(query)
    media.addEventListener("change", onChange)
    return () => media.removeEventListener("change", onChange)
  }
  const getSnapshot = () => window.matchMedia(query).matches
  return () => useSyncExternalStore(subscribe, getSnapshot)
}

// A phone in portrait is narrower than 600 pixels and one in landscape is lower
// than 480. Tablets are larger in both directions.
const useIsPhoneSize = createMediaQueryHook(
  "(max-width: 599px), (max-height: 479px)",
)

/** Whether to use the layout for phones. */
export const useIsCompact = () => {
  const isPhoneSize = useIsPhoneSize()
  return isAvailable && isPhoneSize
}

export const useIsLandscape = createMediaQueryHook("(orientation: landscape)")
