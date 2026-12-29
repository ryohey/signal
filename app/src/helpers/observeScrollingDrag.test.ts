import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { observeScrollingDrag } from "./observeScrollingDrag"

const pointer = (type: string, x: number, y: number) =>
  new PointerEvent(type, { pointerId: 1, clientX: x, clientY: y })

// a view of 200 x 100 pixels that can scroll 50 pixels to the right
const setup = () => {
  const element = document.createElement("div")
  element.getBoundingClientRect = () => new DOMRect(0, 0, 200, 100)
  document.body.append(element)

  let scrollLeft = 0
  const handler = { onMouseMove: vi.fn(), onMouseUp: vi.fn() }
  element.addEventListener("pointerdown", (e) =>
    observeScrollingDrag(
      e,
      {
        insets: { right: 0, bottom: 0 },
        getScroll: () => ({ x: scrollLeft, y: 0 }),
        scrollBy: ({ x }) => {
          scrollLeft = Math.max(0, Math.min(50, scrollLeft + x))
        },
      },
      handler,
    ),
  )
  element.dispatchEvent(pointer("pointerdown", 100, 50))
  return { ...handler, getScrollLeft: () => scrollLeft }
}

describe("observeScrollingDrag", () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    document.dispatchEvent(pointer("pointerup", 0, 0))
    document.body.replaceChildren()
    vi.useRealTimers()
  })

  it("does not scroll while the pointer is inside the view", () => {
    const { onMouseMove, getScrollLeft } = setup()

    document.dispatchEvent(pointer("pointermove", 150, 60))
    vi.advanceTimersByTime(1000)

    expect(getScrollLeft()).toBe(0)
    expect(onMouseMove).toHaveBeenCalledTimes(1)
    expect(onMouseMove.mock.lastCall?.[1]).toEqual({ x: 50, y: 10 })
  })

  it("scrolls while the pointer rests past the edge, and reports it as movement", () => {
    const { onMouseMove, getScrollLeft } = setup()

    document.dispatchEvent(pointer("pointermove", 220, 50))
    vi.advanceTimersByTime(2000)

    expect(getScrollLeft()).toBe(50)
    expect(onMouseMove.mock.lastCall?.[1]).toEqual({ x: 170, y: 0 })

    const calls = onMouseMove.mock.calls.length
    vi.advanceTimersByTime(1000)
    expect(onMouseMove).toHaveBeenCalledTimes(calls)
  })

  it("stops when the pointer comes back or is released", () => {
    const { onMouseUp, getScrollLeft } = setup()

    document.dispatchEvent(pointer("pointermove", 210, 50))
    vi.advanceTimersByTime(100)
    document.dispatchEvent(pointer("pointermove", 150, 50))
    const scrolled = getScrollLeft()
    expect(scrolled).toBeGreaterThan(0)
    vi.advanceTimersByTime(1000)
    expect(getScrollLeft()).toBe(scrolled)

    document.dispatchEvent(pointer("pointermove", 210, 50))
    document.dispatchEvent(pointer("pointerup", 210, 50))
    vi.advanceTimersByTime(1000)
    expect(getScrollLeft()).toBe(scrolled)
    expect(onMouseUp).toHaveBeenCalledTimes(1)
  })
})
