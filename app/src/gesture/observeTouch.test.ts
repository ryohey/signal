import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { observeTouch } from "./observeTouch"

describe("observeTouch", () => {
  const canvas = document.createElement("canvas")
  const element = document.createElement("div")
  element.append(canvas)

  const onScroll = vi.fn()
  const onPinch = vi.fn()
  const onPress = vi.fn()
  let stop: () => void

  const fire = (
    type: string,
    pointerId: number,
    x: number,
    y: number,
    pointerType = "touch",
  ) =>
    canvas.dispatchEvent(
      new PointerEvent(type, {
        bubbles: true,
        pointerId,
        pointerType,
        clientX: x,
        clientY: y,
      }),
    )

  beforeEach(() => {
    vi.useFakeTimers()
    vi.clearAllMocks()
    document.body.append(element)
    canvas.addEventListener("pointerdown", onPress)
    stop = observeTouch(element, { onScroll, onPinch })
  })

  afterEach(() => {
    stop()
    element.remove()
    vi.useRealTimers()
  })

  it("does not hold back the mouse", () => {
    fire("pointerdown", 1, 10, 10, "mouse")

    expect(onPress).toHaveBeenCalledTimes(1)
  })

  it("presses with one finger after a moment, a move, or a tap", () => {
    fire("pointerdown", 1, 10, 20)
    expect(onPress).not.toHaveBeenCalled()
    vi.advanceTimersByTime(100)
    expect(onPress).toHaveBeenCalledTimes(1)
    expect(onPress.mock.calls[0][0]).toMatchObject({
      pointerId: 1,
      pointerType: "touch",
      clientX: 10,
      clientY: 20,
    })
    fire("pointerup", 1, 10, 20)

    fire("pointerdown", 2, 10, 20)
    fire("pointermove", 2, 30, 20)
    expect(onPress).toHaveBeenCalledTimes(2)
    fire("pointerup", 2, 30, 20)

    fire("pointerdown", 3, 10, 20)
    fire("pointerup", 3, 10, 20)
    expect(onPress).toHaveBeenCalledTimes(3)

    vi.advanceTimersByTime(100)
    expect(onPress).toHaveBeenCalledTimes(3)
  })

  it("scrolls with two fingers and presses with neither", () => {
    fire("pointerdown", 1, 100, 100)
    fire("pointerdown", 2, 200, 100)
    for (let i = 1; i <= 5; i++) {
      fire("pointermove", 1, 100 + i, 100 + i * 3)
      fire("pointermove", 2, 200 + i, 100 + i * 3)
    }
    fire("pointerup", 1, 105, 115)
    // the finger that is left does nothing
    fire("pointermove", 2, 300, 300)
    fire("pointerup", 2, 300, 300)
    vi.advanceTimersByTime(100)

    const total = onScroll.mock.calls.reduce(
      (sum, [{ x, y }]) => ({ x: sum.x + x, y: sum.y + y }),
      { x: 0, y: 0 },
    )
    expect(total).toEqual({ x: 5, y: 15 })
    expect(onPinch).not.toHaveBeenCalled()
    expect(onPress).not.toHaveBeenCalled()
  })

  it("zooms in the direction in which the fingers lie", () => {
    fire("pointerdown", 1, 100, 100)
    fire("pointerdown", 2, 120, 200)
    fire("pointermove", 2, 120, 220)
    fire("pointermove", 2, 120, 340)

    expect(onPinch.mock.calls).toEqual([["y", 2, { x: 110, y: 220 }]])
  })

  it("lets the first finger finish what it does when a second one follows", () => {
    fire("pointerdown", 1, 100, 100)
    vi.advanceTimersByTime(100)
    fire("pointerdown", 2, 200, 100)
    fire("pointermove", 2, 250, 100)

    expect(onPress).toHaveBeenCalledTimes(1)
    expect(onScroll).not.toHaveBeenCalled()
  })
})
