export type HorizontalPosition = "left" | "center" | "right"

const EDGE_SIZE = 8
// A finger covers more than the edge for the mouse
const TOUCH_EDGE_SIZE = 16

export const getEdgeSize = ({ width }: { width: number }, size = EDGE_SIZE) =>
  Math.min(width / 3, size)

export const getTouchedPosition = (
  rect: { x: number; width: number },
  x: number,
): HorizontalPosition => {
  const edgeSize = getEdgeSize(rect, TOUCH_EDGE_SIZE)
  if (x < rect.x + edgeSize) {
    return "left"
  }
  return x < rect.x + rect.width - edgeSize ? "center" : "right"
}
