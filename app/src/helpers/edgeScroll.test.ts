import { describe, expect, it } from "vitest"
import { getScrollVelocity, getStillArea } from "./edgeScroll"

const visible = { x: 100, y: 50, width: 800, height: 400 }
const insets = { right: 25, bottom: 0 }
const area = getStillArea(visible, insets, { x: 400, y: 200 })

describe("getScrollVelocity", () => {
  it("does not scroll inside the view", () => {
    expect(getScrollVelocity({ x: 100, y: 50 }, area)).toEqual({ x: 0, y: 0 })
    expect(getScrollVelocity({ x: 875, y: 450 }, area)).toEqual({ x: 0, y: 0 })
  })

  it("scrolls towards the edge, faster further out and up to a limit", () => {
    const near = getScrollVelocity({ x: 880, y: 45 }, area)
    const far = getScrollVelocity({ x: 900, y: 20 }, area)

    expect(near.x).toBeGreaterThan(0)
    expect(near.y).toBeLessThan(0)
    expect(far.x).toBeGreaterThan(near.x)
    expect(far.y).toBeLessThan(near.y)
    expect(getScrollVelocity({ x: 5000, y: 200 }, area)).toEqual(
      getScrollVelocity({ x: 9000, y: 200 }, area),
    )
  })

  it("does not scroll at the place where the drag started", () => {
    const start = { x: 890, y: 200 }
    const startsAtEdge = getStillArea(visible, insets, start)

    expect(getScrollVelocity(start, startsAtEdge)).toEqual({ x: 0, y: 0 })
    expect(
      getScrollVelocity({ x: 895, y: 200 }, startsAtEdge).x,
    ).toBeGreaterThan(0)
  })
})
