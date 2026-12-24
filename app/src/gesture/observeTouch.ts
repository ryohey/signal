import { Point } from "@signal-app/geometry"
import { getClientPos } from "../helpers/mouseEvent"

// How long to wait for a second finger before one finger starts to edit
const SECOND_FINGER_TIMEOUT = 80
// One finger that moves this far starts to edit right away.
const PRESS_SLOP = 10
// Two fingers never keep their exact distance while they scroll.
const PINCH_SLOP = 16

export type PinchAxis = "x" | "y"

export interface TouchHandler {
  onScroll: (delta: Point) => void
  // `center` is relative to the canvas that was touched
  onPinch?: (axis: PinchAxis, ratio: number, center: Point) => void
}

type TouchState =
  | { type: "idle" }
  // one finger is down, and a second one may follow
  | { type: "waiting"; downEvent: PointerEvent; timer: number }
  // one finger acts like the mouse
  | { type: "pressing" }
  | {
      type: "scrolling"
      canvas: Element
      fingers: Map<number, Point>
      axis: PinchAxis
      startSpan: number
      // null until the fingers have moved apart or together far enough
      lastSpan: number | null
      // the part of the scroll that is smaller than a pixel
      rest: Point
    }
  // two fingers were down, and one of them still is
  | { type: "releasing" }

/**
 * Lets two fingers scroll and zoom the canvases in an element, while one finger
 * does what the mouse does.
 *
 * The `pointerdown` of the first finger is held back for a moment, so that
 * scrolling does not draw a note first.
 */
export const observeTouch = (
  element: HTMLElement,
  { onScroll, onPinch }: TouchHandler,
) => {
  const fingersDown = new Set<number>()
  let state: TouchState = { type: "idle" }
  let isDispatching = false

  const press = (downEvent: PointerEvent, timer: number) => {
    window.clearTimeout(timer)
    state = { type: "pressing" }
    const { target } = downEvent
    if (!(target instanceof Element) || !target.isConnected) {
      return
    }
    isDispatching = true
    target.dispatchEvent(new PointerEvent(downEvent.type, downEvent))
    isDispatching = false
    // The browser only moves the focus after a tap, not for a drag.
    target.closest<HTMLElement>("[tabindex]")?.focus({ preventScroll: true })
  }

  const startScrolling = (first: PointerEvent, second: PointerEvent) => {
    const a = getClientPos(first)
    const b = getClientPos(second)
    const axis = Math.abs(a.x - b.x) >= Math.abs(a.y - b.y) ? "x" : "y"
    state = {
      type: "scrolling",
      canvas: first.target as Element,
      fingers: new Map([
        [first.pointerId, a],
        [second.pointerId, b],
      ]),
      axis,
      startSpan: Math.abs(a[axis] - b[axis]),
      lastSpan: null,
      rest: { x: 0, y: 0 },
    }
  }

  const onPointerDown = (e: PointerEvent) => {
    if (
      isDispatching ||
      e.pointerType !== "touch" ||
      !(e.target instanceof HTMLCanvasElement)
    ) {
      return
    }
    fingersDown.add(e.pointerId)
    e.stopPropagation()

    if (state.type === "idle") {
      const timer = window.setTimeout(
        () => press(e, timer),
        SECOND_FINGER_TIMEOUT,
      )
      state = { type: "waiting", downEvent: e, timer }
    } else if (state.type === "waiting") {
      window.clearTimeout(state.timer)
      startScrolling(state.downEvent, e)
    }
  }

  const onPointerMove = (e: PointerEvent) => {
    if (state.type === "waiting") {
      const { downEvent, timer } = state
      const { x, y } = Point.sub(getClientPos(e), getClientPos(downEvent))
      if (
        e.pointerId === downEvent.pointerId &&
        Math.hypot(x, y) >= PRESS_SLOP
      ) {
        press(downEvent, timer)
      }
      return
    }
    if (state.type !== "scrolling" || !state.fingers.has(e.pointerId)) {
      return
    }

    const { fingers, axis } = state
    const before = getCenter(fingers)
    fingers.set(e.pointerId, getClientPos(e))
    const center = getCenter(fingers)

    const moved = Point.add(state.rest, Point.sub(center, before))
    const delta = { x: Math.trunc(moved.x), y: Math.trunc(moved.y) }
    state.rest = Point.sub(moved, delta)
    if (delta.x !== 0 || delta.y !== 0) {
      onScroll(delta)
    }

    const [a, b] = [...fingers.values()]
    const span = Math.max(1, Math.abs(a[axis] - b[axis]))
    if (state.lastSpan !== null) {
      const { left, top } = state.canvas.getBoundingClientRect()
      onPinch?.(
        axis,
        span / state.lastSpan,
        Point.sub(center, { x: left, y: top }),
      )
      state.lastSpan = span
    } else if (Math.abs(span - state.startSpan) >= PINCH_SLOP) {
      state.lastSpan = span
    }
  }

  const onPointerEnd = (e: PointerEvent) => {
    if (!fingersDown.delete(e.pointerId)) {
      return
    }
    if (state.type === "waiting") {
      if (e.type === "pointerup") {
        // a tap; `pointerup` goes on to what listens to the press
        press(state.downEvent, state.timer)
      } else {
        window.clearTimeout(state.timer)
      }
    }
    if (fingersDown.size === 0) {
      state = { type: "idle" }
    } else if (state.type === "scrolling") {
      state = { type: "releasing" }
    }
  }

  element.addEventListener("pointerdown", onPointerDown, true)
  window.addEventListener("pointermove", onPointerMove, true)
  window.addEventListener("pointerup", onPointerEnd, true)
  window.addEventListener("pointercancel", onPointerEnd, true)

  return () => {
    if (state.type === "waiting") {
      window.clearTimeout(state.timer)
    }
    element.removeEventListener("pointerdown", onPointerDown, true)
    window.removeEventListener("pointermove", onPointerMove, true)
    window.removeEventListener("pointerup", onPointerEnd, true)
    window.removeEventListener("pointercancel", onPointerEnd, true)
  }
}

const getCenter = (fingers: ReadonlyMap<number, Point>): Point => {
  const [a, b] = [...fingers.values()]
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }
}
