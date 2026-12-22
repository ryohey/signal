import { describe, expect, it } from "vitest"
import { findUncheckedSteps } from "./replay"
import { formatLog, parseLog, parseStep } from "./steps"

describe("steps", () => {
  it("has no place for pixels and selectors", () => {
    expect(() =>
      parseStep('{"do":"click","on":"pianoRoll","at":{"x":10,"y":20}}'),
    ).toThrow("not in the vocabulary")
    expect(() => parseStep('{"do":"click","on":"#tempo-input"}')).toThrow(
      "not in the vocabulary",
    )
  })

  it("names the line that cannot be read", () => {
    expect(() => parseLog('{"do":"open","song":"a"}\n{"do":"jump"}\n')).toThrow(
      "line 2",
    )
  })

  it("writes what it reads", () => {
    const text =
      '{"do":"open","song":"a"}\n{"see":"song.tempo","is":[{"tick":0,"bpm":120}]}\n'

    expect(formatLog(parseLog(text))).toBe(text)
  })

  it("reports operations that no check depends on", async () => {
    const steps = parseLog(
      ["open", "a", "b"]
        .map((key) =>
          key === "open"
            ? '{"do":"open","song":"a"}'
            : `{"do":"key","keys":"${key}"}`,
        )
        .join("\n"),
    )

    // a replay that only fails when "a" is missing
    const unchecked = await findUncheckedSteps(steps, async (rest) => ({
      failures: rest.includes(steps[1]) ? [] : [{ step: 0, message: "" }],
      trace: [],
      trackNames: [],
    }))

    expect(unchecked).toStrictEqual([2])
  })
})
