import { type RefObject, useEffect, useEffectEvent } from "react"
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

  useEffect(
    () =>
      ref.current === null
        ? undefined
        : observeTouch(ref.current, { onScroll, onPinch }),
    [ref],
  )
}
