import { describe, expect, it } from "vitest"
import { extended, getDraggedKeys, withMovedEnd } from "./noteLength"

const grid = {
  quantizeRound: (tick: number) => Math.round(tick / 100) * 100,
  minDuration: 100,
}
const note = { tick: 200, duration: 200 }

describe("withMovedEnd", () => {
  it("moves the end along the grid", () => {
    expect(withMovedEnd(note, 110, grid)).toEqual({ tick: 200, duration: 300 })
    expect(withMovedEnd(note, -90, grid)).toEqual({ tick: 200, duration: 100 })
  })

  it("keeps the shortest length", () => {
    expect(withMovedEnd(note, -900, grid)).toEqual({ tick: 200, duration: 100 })
  })

  it("does not make a note longer that is already shorter than that", () => {
    const short = { tick: 200, duration: 30 }
    expect(withMovedEnd(short, -900, grid)).toEqual(short)
  })

  it("leaves an end off the grid for a small movement", () => {
    const offGrid = { tick: 200, duration: 230 }
    expect(withMovedEnd(offGrid, 20, grid)).toEqual(offGrid)
  })
})

describe("extended", () => {
  it("moves the right end for a drag to the right", () => {
    expect(extended(note, 210, grid)).toEqual({ tick: 200, duration: 400 })
  })

  it("moves the left end for a drag to the left", () => {
    expect(extended(note, -110, grid)).toEqual({ tick: 100, duration: 300 })
  })

  it("stops at the start of the song", () => {
    expect(extended(note, -900, grid)).toEqual({ tick: 0, duration: 400 })
  })

  it("never makes a note shorter", () => {
    const offGrid = { tick: 200, duration: 245 }
    expect(extended(offGrid, 0, grid)).toEqual(offGrid)
    expect(extended({ tick: 170, duration: 30 }, -60, grid)).toEqual({
      tick: 100,
      duration: 100,
    })
    expect(extended({ tick: 130, duration: 100 }, 55, grid)).toEqual({
      tick: 130,
      duration: 170,
    })
  })
})

describe("getDraggedKeys", () => {
  it("ignores a drag that is not quite level", () => {
    expect(getDraggedKeys(0, 0.7)).toBe(0)
    expect(getDraggedKeys(1, 0.4)).toBe(1)
  })

  it("follows the finger to other keys", () => {
    expect(getDraggedKeys(0, 0.8)).toBe(1)
    expect(getDraggedKeys(0, -3.2)).toBe(-3)
    expect(getDraggedKeys(1, 0.2)).toBe(0)
  })
})
