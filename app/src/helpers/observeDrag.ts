import { Point } from "@signal-app/geometry"
import { getClientPos } from "./mouseEvent"

// A finger never stays completely still, so a tap may move this far.
const TAP_SLOP = 5

export interface DragHandler {
  onMouseMove?: (e: PointerEvent, delta: Point) => void
  onMouseUp?: (e: PointerEvent) => void
  onClick?: (e: PointerEvent) => void
}

/**
 * Follows the mouse, finger, or pen that caused the `pointerdown` event until
 * it is released.
 */
export const observeDrag = (
  downEvent: PointerEvent,
  { onMouseMove, onMouseUp, onClick }: DragHandler,
) => {
  const { pointerId, pointerType } = downEvent
  const startClientPos = getClientPos(downEvent)
  const slop = pointerType === "touch" ? TAP_SLOP : 0
  let isMoved = false
  let lastEvent = downEvent

  const onGlobalPointerMove = (e: PointerEvent) => {
    if (e.pointerId !== pointerId) {
      return
    }
    const delta = Point.sub(getClientPos(e), startClientPos)
    if (!isMoved && Math.hypot(delta.x, delta.y) < slop) {
      return
    }
    isMoved = true
    lastEvent = e
    onMouseMove?.(e, delta)
  }

  const finish = (e: PointerEvent) => {
    onMouseUp?.(e)

    if (!isMoved) {
      onClick?.(e)
    }

    document.removeEventListener("pointermove", onGlobalPointerMove)
    document.removeEventListener("pointerup", onGlobalPointerUp)
    document.removeEventListener("pointercancel", onGlobalPointerCancel)
  }

  const onGlobalPointerUp = (e: PointerEvent) => {
    if (e.pointerId === pointerId) {
      finish(e)
    }
  }

  // The browser took the pointer away. This event has no position.
  const onGlobalPointerCancel = (e: PointerEvent) => {
    if (e.pointerId === pointerId) {
      finish(lastEvent)
    }
  }

  document.addEventListener("pointermove", onGlobalPointerMove)
  document.addEventListener("pointerup", onGlobalPointerUp)
  document.addEventListener("pointercancel", onGlobalPointerCancel)
}
