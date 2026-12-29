import { type Point, Rect } from "@signal-app/geometry"

// Scroll bars cover the right and the bottom of the views, and there is no room
// to go past them in a maximized window. So the view scrolls from there on. At
// the left and at the top there is always something else, such as the ruler.
export interface EdgeInsets {
  readonly right: number
  readonly bottom: number
}

// pixels per second, for each pixel that the pointer is past the edge
const SPEED_PER_PIXEL = 20
const MAX_SPEED = 1500

/** The part of an element that is not cut off by its ancestors or the window. */
export const getVisibleRect = (element: Element): Rect => {
  let { left, top, right, bottom } = element.getBoundingClientRect()

  const clip = (by: Rect) => {
    left = Math.max(left, by.x)
    top = Math.max(top, by.y)
    right = Math.min(right, by.x + by.width)
    bottom = Math.min(bottom, by.y + by.height)
  }

  clip({ x: 0, y: 0, width: window.innerWidth, height: window.innerHeight })

  for (
    let parent = element.parentElement;
    parent !== null && parent !== document.body;
    parent = parent.parentElement
  ) {
    if (getComputedStyle(parent).overflow !== "visible") {
      clip(parent.getBoundingClientRect())
    }
  }

  return { x: left, y: top, width: right - left, height: bottom - top }
}

/**
 * The area in which the pointer does not scroll. It includes the place where
 * the drag started, so that a drag that starts at an edge does not scroll
 * before it goes further out.
 */
export const getStillArea = (
  visible: Rect,
  insets: EdgeInsets,
  start: Point,
): Rect =>
  Rect.fromPoints(
    { x: Math.min(visible.x, start.x), y: Math.min(visible.y, start.y) },
    {
      x: Math.max(Rect.right(visible) - insets.right, start.x),
      y: Math.max(Rect.bottom(visible) - insets.bottom, start.y),
    },
  )

const getSpeed = (position: number, from: number, to: number): number => {
  const distance =
    position < from ? position - from : position > to ? position - to : 0
  return Math.max(-MAX_SPEED, Math.min(MAX_SPEED, distance * SPEED_PER_PIXEL))
}

/** How fast to scroll in pixels per second: the further out, the faster. */
export const getScrollVelocity = (pointer: Point, stillArea: Rect): Point => ({
  x: getSpeed(pointer.x, stillArea.x, Rect.right(stillArea)),
  y: getSpeed(pointer.y, stillArea.y, Rect.bottom(stillArea)),
})
