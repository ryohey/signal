import { describe, expect, it } from "vitest"
import { getDraggedKeys, withMovedEnd, withMovedStart } from "./noteLength"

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

describe("withMovedStart", () => {
  it("moves a note along the grid and keeps its length", () => {
    expect(withMovedStart(note, 110, grid)).toEqual({
      tick: 300,
      duration: 200,
    })
    expect(withMovedStart(note, -90, grid)).toEqual({
      tick: 100,
      duration: 200,
    })
  })

  it("stops at the start of the song", () => {
    expect(withMovedStart(note, -900, grid)).toEqual({ tick: 0, duration: 200 })
  })

  it("leaves a note off the grid for a small movement", () => {
    const offGrid = { tick: 230, duration: 200 }
    expect(withMovedStart(offGrid, 20, grid)).toEqual(offGrid)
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
