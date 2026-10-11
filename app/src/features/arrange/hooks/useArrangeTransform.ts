import { useCallback, useMemo } from "react"
import { ArrangeCoordTransform } from "../entities/ArrangeCoordTransform"
import { useArrangeTickScroll } from "./useArrangeView"
import { useTrackScroll } from "./useTrackScroll"

export function useArrangeTransform() {
  "use no memo"
  return {
    get trackTransform() {
      const { transform: tickTransform } = useArrangeTickScroll()
      const { transform: trackTransform } = useTrackScroll()
      return useMemo(
        () => new ArrangeCoordTransform(tickTransform, trackTransform),
        [tickTransform, trackTransform],
      )
    },
    get scrollBy() {
      const { setScrollLeftInPixels } = useArrangeTickScroll()
      const { setScrollTop } = useTrackScroll()
      return useCallback(
        (x: number, y: number) => {
          setScrollLeftInPixels((prev) => prev - x)
          setScrollTop((prev) => prev - y)
        },
        [setScrollLeftInPixels, setScrollTop],
      )
    },
  }
}
