// Less than what a browser needs to start scrolling
const SLOP = 3
const SPEED_WINDOW = 100
// of the size of the element
const CLOSE_DISTANCE = 0.3
// px per millisecond
const CLOSE_SPEED = 0.4

export type SwipeDirection = "down" | "left"

export interface SwipeOptions {
  /** Read when a finger touches the element */
  getDirection: () => SwipeDirection
  /** The distance is 0 or more, `size` is what it takes to move it out */
  onMove: (distance: number, size: number, direction: SwipeDirection) => void
  onEnd: (isClosed: boolean) => void
}

type Sample = { time: number; distance: number }

const isScrolledDown = (target: Element, root: Element): boolean => {
  for (
    let element: Element | null = target;
    element !== null && element !== root;
    element = element.parentElement
  ) {
    if (element.scrollTop > 0) {
      return true
    }
  }
  return false
}

const isSwipeOut = (samples: readonly Sample[], size: number): boolean => {
  const last = samples[samples.length - 1]
  const first =
    samples.find(({ time }) => last.time - time <= SPEED_WINDOW) ?? last
  const speed =
    (last.distance - first.distance) / Math.max(last.time - first.time, 1)
  // Moved back at the end, it stays open
  return (
    speed > CLOSE_SPEED ||
    (speed > -CLOSE_SPEED && last.distance > size * CLOSE_DISTANCE)
  )
}

/**
 * Follows a finger that moves the element out of the screen. Lists in it still
 * scroll, and only move the element when they are at their top.
 */
export const observeSwipe = (
  element: HTMLElement,
  { getDirection, onMove, onEnd }: SwipeOptions,
) => {
  let start: {
    x: number
    y: number
    time: number
    direction: SwipeDirection
  } | null = null
  let samples: Sample[] = []

  const end = (isClosed: boolean) => {
    start = null
    if (samples.length > 0) {
      samples = []
      onEnd(isClosed)
    }
  }

  const getSize = (direction: SwipeDirection) =>
    direction === "down" ? element.offsetHeight : element.offsetWidth

  const onTouchStart = (e: TouchEvent) => {
    end(false)
    if (
      e.touches.length !== 1 ||
      !(e.target instanceof Element) ||
      // These follow the finger themselves
      e.target.closest("[data-orientation], input, select, textarea") !== null
    ) {
      return
    }
    const { clientX: x, clientY: y } = e.touches[0]
    start = { x, y, time: e.timeStamp, direction: getDirection() }
  }

  const onTouchMove = (e: TouchEvent) => {
    if (start === null) {
      return
    }
    const { direction } = start
    const dx = e.touches[0].clientX - start.x
    const dy = e.touches[0].clientY - start.y
    const [distance, across] = direction === "down" ? [dy, dx] : [-dx, dy]

    if (samples.length === 0) {
      if (Math.hypot(dx, dy) < SLOP) {
        return
      }
      const isScroll =
        !e.cancelable ||
        distance <= Math.abs(across) ||
        (direction === "down" &&
          e.target instanceof Element &&
          isScrolledDown(e.target, element))
      if (isScroll) {
        start = null
        return
      }
      // A flick may only send a single move
      samples.push({ time: start.time, distance: 0 })
    }
    if (e.cancelable) {
      e.preventDefault()
    }
    const moved = Math.max(distance, 0)
    samples.push({ time: e.timeStamp, distance: moved })
    onMove(moved, getSize(direction), direction)
  }

  const onTouchEnd = (e: TouchEvent) => {
    if (start === null || samples.length === 0) {
      start = null
      return
    }
    // The finger may have rested before it left
    const { distance } = samples[samples.length - 1]
    end(
      isSwipeOut(
        [...samples, { time: e.timeStamp, distance }],
        getSize(start.direction),
      ),
    )
  }

  const onTouchCancel = () => end(false)

  element.addEventListener("touchstart", onTouchStart, { passive: true })
  // React would listen passively, and the list would scroll as well
  element.addEventListener("touchmove", onTouchMove, { passive: false })
  element.addEventListener("touchend", onTouchEnd)
  element.addEventListener("touchcancel", onTouchCancel)

  return () => {
    element.removeEventListener("touchstart", onTouchStart)
    element.removeEventListener("touchmove", onTouchMove)
    element.removeEventListener("touchend", onTouchEnd)
    element.removeEventListener("touchcancel", onTouchCancel)
  }
}
