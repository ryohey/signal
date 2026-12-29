import { Point } from "@signal-app/geometry"
import {
  type EdgeInsets,
  getScrollVelocity,
  getStillArea,
  getVisibleRect,
} from "./edgeScroll"
import { getClientPos } from "./mouseEvent"
import { type DragHandler, observeDrag } from "./observeDrag"

export interface ScrollTarget {
  readonly insets: EdgeInsets
  getScroll: () => Point
  // must keep the scroll position in range
  scrollBy: (delta: Point) => void
}

// The browser may pause frames. The view must not jump after that.
const MAX_FRAME_MS = 50

/**
 * Like `observeDrag`, but scrolls while the pointer is at an edge of the view.
 * The delta includes how far the view has scrolled since the start, so it is
 * the distance in the content and not on the screen.
 */
export const observeScrollingDrag = (
  downEvent: PointerEvent,
  { insets, getScroll, scrollBy }: ScrollTarget,
  handler: DragHandler,
) => {
  const startClientPos = getClientPos(downEvent)
  const startScroll = getScroll()
  const stillArea = getStillArea(
    getVisibleRect(downEvent.target as Element),
    insets,
    startClientPos,
  )
  let velocity: Point = { x: 0, y: 0 }
  // less than a pixel is kept for the next frame
  let rest: Point = { x: 0, y: 0 }
  let frame: number | null = null
  let lastTime = 0
  let lastEvent = downEvent

  const notify = () => {
    const pointerDelta = Point.sub(getClientPos(lastEvent), startClientPos)
    const scrollDelta = Point.sub(getScroll(), startScroll)
    handler.onMouseMove?.(lastEvent, Point.add(pointerDelta, scrollDelta))
  }

  const stop = () => {
    if (frame !== null) {
      cancelAnimationFrame(frame)
      frame = null
    }
    rest = { x: 0, y: 0 }
  }

  const onFrame = () => {
    frame = requestAnimationFrame(onFrame)

    const now = performance.now()
    const seconds = Math.min(now - lastTime, MAX_FRAME_MS) / 1000
    lastTime = now

    const x = rest.x + velocity.x * seconds
    const y = rest.y + velocity.y * seconds
    const delta = { x: Math.trunc(x), y: Math.trunc(y) }
    rest = Point.sub({ x, y }, delta)

    const before = getScroll()
    scrollBy(delta)
    const after = getScroll()

    if (before.x !== after.x || before.y !== after.y) {
      notify()
    }
  }

  observeDrag(downEvent, {
    ...handler,
    onMouseMove: (e) => {
      lastEvent = e
      velocity = getScrollVelocity(getClientPos(e), stillArea)

      if (velocity.x === 0 && velocity.y === 0) {
        stop()
      } else if (frame === null) {
        lastTime = performance.now()
        frame = requestAnimationFrame(onFrame)
      }

      notify()
    },
    onMouseUp: (e) => {
      stop()
      handler.onMouseUp?.(e)
    },
  })
}
