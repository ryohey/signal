import { type RefObject, useEffect, useEffectEvent } from "react"
import { observeTap } from "../gesture/observeTap"
import { observeTouch, type TouchHandler } from "../gesture/observeTouch"

// Scrolls and zooms the canvases in the element with two fingers.
export function useTouch(
  ref: RefObject<HTMLElement | null>,
  handler: TouchHandler,
) {
  const onScroll = useEffectEvent(handler.onScroll)
  const onPinch = useEffectEvent<NonNullable<TouchHandler["onPinch"]>>(
    (...args) => handler.onPinch?.(...args),
  )

  useEffect(() => {
    const element = ref.current
    if (element === null) {
      return
    }
    const stopTouch = observeTouch(element, { onScroll, onPinch })
    const stopTap = observeTap(element)
    return () => {
      stopTouch()
      stopTap()
    }
  }, [ref])
}
