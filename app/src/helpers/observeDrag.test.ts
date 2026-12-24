import { afterEach, describe, expect, it, vi } from "vitest"
import { observeDrag } from "./observeDrag"

const pointer = (
  type: string,
  x: number,
  y: number,
  init: PointerEventInit = {},
) =>
  new PointerEvent(type, {
    pointerId: 1,
    pointerType: "mouse",
    clientX: x,
    clientY: y,
    ...init,
  })

const observe = (init: PointerEventInit = {}) => {
  const handler = { onMouseMove: vi.fn(), onMouseUp: vi.fn(), onClick: vi.fn() }
  observeDrag(pointer("pointerdown", 10, 10, init), handler)
  return handler
}

describe("observeDrag", () => {
  afterEach(() => {
    document.dispatchEvent(pointer("pointerup", 0, 0))
  })

  it("reports how far the pointer has moved until it is released", () => {
    const { onMouseMove, onMouseUp, onClick } = observe()

    document.dispatchEvent(pointer("pointermove", 15, 30))
    document.dispatchEvent(pointer("pointerup", 15, 30))
    document.dispatchEvent(pointer("pointermove", 50, 50))

    expect(onMouseMove).toHaveBeenCalledTimes(1)
    expect(onMouseMove.mock.calls[0][1]).toEqual({ x: 5, y: 20 })
    expect(onMouseUp).toHaveBeenCalledTimes(1)
    expect(onClick).not.toHaveBeenCalled()
  })

  it("ignores other fingers", () => {
    const { onMouseMove, onMouseUp } = observe()

    document.dispatchEvent(pointer("pointermove", 50, 50, { pointerId: 2 }))
    document.dispatchEvent(pointer("pointerup", 50, 50, { pointerId: 2 }))

    expect(onMouseMove).not.toHaveBeenCalled()
    expect(onMouseUp).not.toHaveBeenCalled()
  })

  it("takes a finger that trembles for a click, but not a mouse", () => {
    const touch = observe({ pointerType: "touch" })
    document.dispatchEvent(pointer("pointermove", 12, 12))
    document.dispatchEvent(pointer("pointerup", 12, 12))

    expect(touch.onMouseMove).not.toHaveBeenCalled()
    expect(touch.onClick).toHaveBeenCalledTimes(1)

    const mouse = observe()
    document.dispatchEvent(pointer("pointermove", 12, 12))
    document.dispatchEvent(pointer("pointerup", 12, 12))

    expect(mouse.onClick).not.toHaveBeenCalled()
  })

  it("ends at the last position when the browser takes the pointer away", () => {
    const { onMouseUp } = observe()

    document.dispatchEvent(pointer("pointermove", 40, 50))
    document.dispatchEvent(pointer("pointercancel", 0, 0))

    expect(onMouseUp).toHaveBeenCalledTimes(1)
    expect(onMouseUp.mock.calls[0][0].clientX).toBe(40)
  })
})
