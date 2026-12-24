import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { observeTap } from "./observeTap"

describe("observeTap", () => {
  const element = document.createElement("div")
  const canvas = document.createElement("canvas")
  const button = document.createElement("button")
  element.append(canvas, button)

  const onMouse = vi.fn()
  let stop: () => void

  const fire = (
    target: HTMLElement,
    type: string,
    time: number,
    points: readonly (readonly [number, number])[],
  ) => {
    const event = new Event(type, { bubbles: true, cancelable: true })
    Object.defineProperties(event, {
      timeStamp: { value: time },
      touches: {
        value: points.map(([clientX, clientY]) => ({ clientX, clientY })),
      },
    })
    target.dispatchEvent(event)
    return event
  }

  const tap = (time: number, x: number) => {
    fire(canvas, "touchstart", time, [[x, 10]])
    fire(canvas, "touchend", time + 50, [])
  }

  const sent = () => onMouse.mock.calls.map(([e]) => [e.type, e.detail])

  beforeEach(() => {
    onMouse.mockClear()
    document.body.append(element)
    for (const type of ["mousedown", "mouseup", "click"]) {
      document.addEventListener(type, onMouse)
    }
    stop = observeTap(element)
  })

  afterEach(() => {
    stop()
    element.remove()
    for (const type of ["mousedown", "mouseup", "click"]) {
      document.removeEventListener(type, onMouse)
    }
  })

  it("keeps the browser from handling a touch on a canvas only", () => {
    expect(fire(canvas, "touchstart", 0, [[10, 10]]).defaultPrevented).toBe(
      true,
    )
    expect(fire(button, "touchstart", 0, [[10, 10]]).defaultPrevented).toBe(
      false,
    )
  })

  it("sends what the mouse would after a tap", () => {
    tap(0, 10)
    expect(sent()).toEqual([
      ["mousedown", 1],
      ["mouseup", 1],
      ["click", 1],
    ])
    expect(onMouse.mock.calls[0][0]).toMatchObject({ clientX: 10, clientY: 10 })
  })

  it("counts taps that follow each other in the same place", () => {
    tap(0, 10)
    tap(200, 12)
    tap(400, 200)
    tap(2000, 200)
    expect(
      sent()
        .filter(([type]) => type === "mousedown")
        .map(([, detail]) => detail),
    ).toEqual([1, 2, 1, 1])
  })

  it("sends nothing after a drag, a long press, or two fingers", () => {
    fire(canvas, "touchstart", 0, [[10, 10]])
    fire(canvas, "touchmove", 20, [[40, 10]])
    fire(canvas, "touchend", 50, [])

    fire(canvas, "touchstart", 1000, [[10, 10]])
    fire(canvas, "touchend", 1600, [])

    fire(canvas, "touchstart", 3000, [[10, 10]])
    fire(canvas, "touchstart", 3010, [
      [10, 10],
      [90, 10],
    ])
    fire(canvas, "touchend", 3050, [[10, 10]])
    fire(canvas, "touchend", 3060, [])

    expect(onMouse).not.toHaveBeenCalled()
  })
})
