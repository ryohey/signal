// Browsers accept a slightly moved finger as a tap, but not a long press.
const TAP_SLOP = 10
const TAP_TIMEOUT = 500
const DOUBLE_TAP_TIMEOUT = 400
const DOUBLE_TAP_SLOP = 30

interface Tap {
  time: number
  x: number
  y: number
  count: number
}

/**
 * Keeps the browser from doing anything of its own when a finger touches a
 * canvas in the element. iOS would show its magnifier for a long press, even
 * where no text can be selected.
 *
 * That also stops the mouse events and the click after a tap, so this sends
 * them instead. The ruler and open popovers rely on them.
 */
export const observeTap = (element: HTMLElement) => {
  let current: Tap | null = null
  let last: Tap | null = null

  const onTouchStart = (e: TouchEvent) => {
    if (!(e.target instanceof HTMLCanvasElement)) {
      return
    }
    if (e.cancelable) {
      e.preventDefault()
    }
    if (e.touches.length !== 1) {
      current = null
      return
    }
    const { clientX: x, clientY: y } = e.touches[0]
    const isRepeated =
      last !== null &&
      e.timeStamp - last.time < DOUBLE_TAP_TIMEOUT &&
      Math.hypot(x - last.x, y - last.y) < DOUBLE_TAP_SLOP
    const count = last !== null && isRepeated ? last.count + 1 : 1
    current = { time: e.timeStamp, x, y, count }
  }

  const onTouchMove = (e: TouchEvent) => {
    if (current === null) {
      return
    }
    const { clientX, clientY } = e.touches[0]
    if (Math.hypot(clientX - current.x, clientY - current.y) >= TAP_SLOP) {
      current = null
    }
  }

  const onTouchEnd = (e: TouchEvent) => {
    const tap = current
    current = null
    last = null
    if (
      tap === null ||
      e.timeStamp - tap.time >= TAP_TIMEOUT ||
      e.target === null
    ) {
      return
    }
    last = { ...tap, time: e.timeStamp }
    for (const type of ["mousedown", "mouseup", "click"]) {
      e.target.dispatchEvent(
        new MouseEvent(type, {
          bubbles: true,
          cancelable: true,
          composed: true,
          detail: tap.count,
          clientX: tap.x,
          clientY: tap.y,
          ctrlKey: e.ctrlKey,
          altKey: e.altKey,
          shiftKey: e.shiftKey,
          metaKey: e.metaKey,
        }),
      )
    }
  }

  const onTouchCancel = () => {
    current = null
    last = null
  }

  element.addEventListener("touchstart", onTouchStart, { passive: false })
  element.addEventListener("touchmove", onTouchMove, { passive: true })
  element.addEventListener("touchend", onTouchEnd)
  element.addEventListener("touchcancel", onTouchCancel)

  return () => {
    element.removeEventListener("touchstart", onTouchStart)
    element.removeEventListener("touchmove", onTouchMove)
    element.removeEventListener("touchend", onTouchEnd)
    element.removeEventListener("touchcancel", onTouchCancel)
  }
}
