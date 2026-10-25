import { describe, expect, it } from "vitest"
import { trackIndexAfterInsert, trackIndexAfterMove } from "./trackIndex"

describe("trackIndexAfterInsert", () => {
  it("shifts tracks at or after the inserted index", () => {
    expect(trackIndexAfterInsert(1, 2)).toBe(1)
    expect(trackIndexAfterInsert(2, 2)).toBe(3)
    expect(trackIndexAfterInsert(3, 2)).toBe(4)
  })
})

describe("trackIndexAfterMove", () => {
  it("follows the moved track", () => {
    expect(trackIndexAfterMove(1, 1, 3)).toBe(3)
    expect(trackIndexAfterMove(3, 3, 1)).toBe(1)
  })

  it("shifts tracks between the old and new positions", () => {
    // moving down shifts the tracks in between up
    expect(trackIndexAfterMove(2, 1, 3)).toBe(1)
    expect(trackIndexAfterMove(3, 1, 3)).toBe(2)
    // moving up shifts the tracks in between down
    expect(trackIndexAfterMove(1, 3, 1)).toBe(2)
    expect(trackIndexAfterMove(2, 3, 1)).toBe(3)
  })

  it("keeps tracks outside the range", () => {
    expect(trackIndexAfterMove(0, 1, 3)).toBe(0)
    expect(trackIndexAfterMove(4, 1, 3)).toBe(4)
  })
})
