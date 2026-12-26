import { describe, expect, it } from "vitest"
import { createKeyboardLayout, getKeyRange } from "./KeyboardLayout"

describe("getKeyRange", () => {
  it("is a piano with 88 keys when all notes are on it", () => {
    expect(getKeyRange([])).toEqual({ lowest: 21, highest: 108 })
    expect(getKeyRange([21, 60, 108])).toEqual({ lowest: 21, highest: 108 })
  })

  it("grows for notes outside of a piano and ends with white keys", () => {
    expect(getKeyRange([18, 109])).toEqual({ lowest: 17, highest: 110 })
    expect(getKeyRange([0, 127])).toEqual({ lowest: 0, highest: 127 })
  })
})

describe("createKeyboardLayout", () => {
  it("fills the width with white keys of the same width", () => {
    const keys = createKeyboardLayout({ lowest: 21, highest: 108 }, 520)
    const whiteKeys = keys.filter((key) => !key.isBlack)

    expect(keys).toHaveLength(88)
    expect(whiteKeys).toHaveLength(52)
    whiteKeys.forEach((key, i) => {
      expect(key.x).toBeCloseTo(i * 10)
      expect(key.width).toBeCloseTo(10)
    })
  })

  it("puts a black key over the gap between its white keys", () => {
    const [c, cSharp, d] = createKeyboardLayout(
      { lowest: 60, highest: 71 },
      700,
    )
    expect(cSharp.isBlack).toBe(true)
    expect(cSharp.x).toBeGreaterThan(c.x)
    expect(cSharp.x).toBeLessThan(d.x)
    expect(cSharp.x + cSharp.width).toBeGreaterThan(d.x)
    expect(cSharp.x + cSharp.width).toBeLessThan(d.x + d.width)
  })
})
