import { describe, expect, it } from "vitest"
import {
  trackIndexAfterInsert,
  trackIndexAfterMove,
  trackRangeAfterInsert,
  trackRangeAfterMove,
} from "./trackIndex"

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

describe("trackRangeAfterInsert", () => {
  // tracks 1 and 2
  const range = { fromTrackIndex: 1, toTrackIndex: 3 }

  it("does not grow when a track is inserted right below", () => {
    expect(trackRangeAfterInsert(range, 3)).toEqual(range)
  })

  it("shifts when a track is inserted above", () => {
    expect(trackRangeAfterInsert(range, 1)).toEqual({
      fromTrackIndex: 2,
      toTrackIndex: 4,
    })
  })

  it("includes a track that is inserted in between", () => {
    expect(trackRangeAfterInsert(range, 2)).toEqual({
      fromTrackIndex: 1,
      toTrackIndex: 4,
    })
  })
})

describe("trackRangeAfterMove", () => {
  // tracks 1 and 2
  const range = { fromTrackIndex: 1, toTrackIndex: 3 }

  it("stays when tracks right below are moved", () => {
    expect(trackRangeAfterMove(range, 3, 4)).toEqual(range)
    expect(trackRangeAfterMove(range, 4, 3)).toEqual(range)
  })

  it("shifts when a track is moved past it", () => {
    expect(trackRangeAfterMove(range, 0, 3)).toEqual({
      fromTrackIndex: 0,
      toTrackIndex: 2,
    })
    expect(trackRangeAfterMove(range, 3, 0)).toEqual({
      fromTrackIndex: 2,
      toTrackIndex: 4,
    })
  })

  it("is given up when the moved track enters or leaves", () => {
    expect(trackRangeAfterMove(range, 2, 4)).toBeNull()
    expect(trackRangeAfterMove(range, 4, 2)).toBeNull()
  })
})
