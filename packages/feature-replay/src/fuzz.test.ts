import { describe, expect, it } from "vitest"
import { createRandom, isRepeated, shrink, vary } from "./fuzz.ts"
import type { DoStep } from "./steps.ts"

const key = (keys: string): DoStep => ({ do: "key", keys })
const open: DoStep = { do: "open", song: "one-track" }

describe("createRandom", () => {
  it("gives the same numbers for the same seed", () => {
    const take = (seed: number) => {
      const random = createRandom(seed)
      return Array.from({ length: 5 }, () => random.between(0, 1000))
    }
    expect(take(1)).toEqual(take(1))
    expect(take(1)).not.toEqual(take(2))
  })
})

describe("vary", () => {
  it("does not move away from something that is found by its place", () => {
    const step: DoStep = {
      do: "click",
      on: "pianoRoll.note",
      at: { tick: 480, pitch: 60, part: "center" },
    }
    const random = createRandom(1)
    for (let i = 0; i < 50; i++) {
      expect(vary(step, random)).toMatchObject({ at: { tick: 480, pitch: 60 } })
    }
  })
})

describe("shrink", () => {
  it("keeps only the steps that are needed", async () => {
    const steps = [open, ..."ABCDEFGH".split("").map(key)]
    const needed = [key("B"), key("G")]
    const stillDiffers = async (shorter: readonly DoStep[]) =>
      needed.every((step) => shorter.some((s) => equal(s, step)))
        ? [...shorter]
        : null
    expect(await shrink(steps, stillDiffers, Number.POSITIVE_INFINITY)).toEqual(
      [open, ...needed],
    )
  })
})

const equal = (a: DoStep, b: DoStep) => JSON.stringify(a) === JSON.stringify(b)

describe("isRepeated", () => {
  const finding = { kind: "song", lines: [], steps: [open, key("Mod+Z")] }

  it("recognizes a finding among other steps", () => {
    const steps = [open, key("A"), key("Mod+Z")]
    expect(isRepeated(finding, steps, { kind: "song", lines: [] })).toBe(true)
  })

  it("tells other kinds and other steps apart", () => {
    const steps = [open, key("Mod+Z")]
    expect(isRepeated(finding, steps, { kind: "view", lines: [] })).toBe(false)
    expect(
      isRepeated(finding, [open, key("A")], { kind: "song", lines: [] }),
    ).toBe(false)
  })
})
