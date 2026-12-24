import { describe, expect, it } from "vitest"
import { findUncheckedSteps } from "./replay"
import { formatLog, needsCloud, parseLog, parseStep, usesTouch } from "./steps"

describe("steps", () => {
  it("has no place for pixels and selectors", () => {
    expect(() =>
      parseStep('{"do":"click","on":"pianoRoll","at":{"x":10,"y":20}}'),
    ).toThrow("not in the vocabulary")
    expect(() => parseStep('{"do":"click","on":"#tempo-input"}')).toThrow(
      "no such thing",
    )
  })

  it("asks for the right position in each place", () => {
    const written = [
      '{"do":"drag","on":"arrange","from":{"tick":0,"track":"piano"},"to":{"tick":480,"track":"bass"}}',
      '{"do":"click","on":"trackList","at":{"track":"bass"},"button":"right"}',
      '{"do":"input","value":"100","on":"field","at":{"name":"Velocity"},"finish":"Enter"}',
      '{"see":"value","on":"toolbar.volume","is":null}',
    ]
    for (const line of written) {
      expect(parseStep(line)).toStrictEqual(JSON.parse(line))
    }
    expect(() =>
      parseStep('{"do":"click","on":"trackList","at":{"pitch":60}}'),
    ).toThrow()
    expect(() => parseStep('{"do":"click","on":"pianoKeys"}')).toThrow()
  })

  it("does not mix fingers with the mouse and the keyboard", () => {
    const tap = '{"do":"click","on":"ruler","at":{"tick":0},"fingers":1}'

    expect(usesTouch(parseStep(tap))).toBe(true)
    expect(usesTouch(parseStep(tap.replace(',"fingers":1', "")))).toBe(false)
    for (const extra of ['"button":"right"', '"hold":["Shift"]']) {
      expect(() => parseStep(tap.replace(/}$/, `,${extra}}`))).toThrow()
    }
  })

  it("knows which logs need the emulators", () => {
    const open = parseStep('{"do":"open","song":"a"}')

    expect(needsCloud([open])).toBe(false)
    expect(
      needsCloud([open, parseStep('{"do":"account","name":"Alice"}')]),
    ).toBe(true)
    expect(needsCloud([open, parseStep('{"do":"visit","page":"/home"}')])).toBe(
      true,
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
      observation: undefined,
    }))

    expect(unchecked).toStrictEqual([2])
  })
})
