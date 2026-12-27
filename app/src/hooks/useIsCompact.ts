import { useSyncExternalStore } from "react"

// Phones: narrower than a tablet in portrait, or as low as a phone in landscape
const query = window.matchMedia("(max-width: 599px), (max-height: 479px)")
const landscapeQuery = window.matchMedia("(orientation: landscape)")

const subscribeTo = (media: MediaQueryList) => (onChange: () => void) => {
  media.addEventListener("change", onChange)
  return () => media.removeEventListener("change", onChange)
}
const subscribe = subscribeTo(query)
const subscribeLandscape = subscribeTo(landscapeQuery)

export const useIsCompact = () =>
  useSyncExternalStore(subscribe, () => query.matches)

export const useIsLandscape = () =>
  useSyncExternalStore(subscribeLandscape, () => landscapeQuery.matches)
