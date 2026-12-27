// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { observeSwipe, type SwipeDirection } from "./observeSwipe"

describe("observeSwipe", () => {
  const sheet = document.createElement("div")
  const list = document.createElement("div")
  const item = document.createElement("div")
  const slider = document.createElement("span")
  slider.dataset["orientation"] = "horizontal"
  sheet.append(list, slider)
  list.append(item)
  Object.defineProperties(sheet, {
    offsetWidth: { value: 300 },
    offsetHeight: { value: 400 },
  })

  const onMove = vi.fn()
  const onEnd = vi.fn()
  let direction: SwipeDirection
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
    return event.defaultPrevented
  }

  /** Moves one finger from 100, 100 and leaves the screen after `time` */
  const swipe = (target: HTMLElement, x: number, y: number, time: number) => {
    fire(target, "touchstart", 0, [[100, 100]])
    const isPrevented = [0.5, 1].map((part) =>
      fire(target, "touchmove", time * part, [
        [100 + x * part, 100 + y * part],
      ]),
    )
    fire(target, "touchend", time, [])
    return isPrevented
  }

  beforeEach(() => {
    vi.clearAllMocks()
    direction = "down"
    list.scrollTop = 0
    stop = observeSwipe(sheet, { getDirection: () => direction, onMove, onEnd })
  })

  afterEach(() => stop())

  it("follows the finger and closes after a long way", () => {
    expect(swipe(item, 5, 200, 2000)).toEqual([true, true])
    expect(onMove.mock.calls).toEqual([
      [100, 400, "down"],
      [200, 400, "down"],
    ])
    expect(onEnd.mock.calls).toEqual([[true]])
  })

  it("stays open after a short way", () => {
    swipe(item, 0, 60, 2000)
    expect(onEnd.mock.calls).toEqual([[false]])
  })

  it("closes after a flick, however short", () => {
    swipe(item, 0, 60, 80)
    expect(onEnd.mock.calls).toEqual([[true]])
  })

  it("stays open when the finger goes back at the end", () => {
    fire(item, "touchstart", 0, [[100, 100]])
    fire(item, "touchmove", 500, [[100, 350]])
    fire(item, "touchmove", 550, [[100, 300]])
    fire(item, "touchend", 560, [])
    expect(onEnd.mock.calls).toEqual([[false]])
  })

  it("moves to the left in landscape", () => {
    direction = "left"
    swipe(item, -200, 5, 2000)
    expect(onMove).toHaveBeenLastCalledWith(200, 300, "left")
    expect(onEnd.mock.calls).toEqual([[true]])
  })

  it("leaves scrolling to the list", () => {
    expect(swipe(item, 0, -200, 100)).toEqual([false, false])
    list.scrollTop = 10
    expect(swipe(item, 0, 200, 100)).toEqual([false, false])
    expect(onMove).not.toHaveBeenCalled()
    expect(onEnd).not.toHaveBeenCalled()
  })

  it("ignores taps, sliders and movement across", () => {
    swipe(item, 0, 2, 50)
    swipe(slider, 0, 200, 100)
    swipe(item, 200, 20, 100)
    expect(onMove).not.toHaveBeenCalled()
    expect(onEnd).not.toHaveBeenCalled()
  })

  it("goes back when a second finger touches or the browser takes over", () => {
    fire(item, "touchstart", 0, [[100, 100]])
    fire(item, "touchmove", 100, [[100, 300]])
    fire(item, "touchstart", 110, [
      [100, 300],
      [200, 300],
    ])
    expect(onEnd.mock.calls).toEqual([[false]])

    fire(item, "touchstart", 200, [[100, 100]])
    fire(item, "touchmove", 300, [[100, 300]])
    fire(item, "touchcancel", 310, [])
    expect(onEnd.mock.calls).toEqual([[false], [false]])
  })
})
