import { describe, expect, it } from "vitest"
import { createPreviewPhrase } from "./previewPhrase"

const range = (begin: number, end: number) =>
  Array.from({ length: end - begin + 1 }, (_, i) => begin + i)

const noteNumbersOf = (noteNumbers: number[], isDrum: boolean) => [
  ...new Set(createPreviewPhrase(noteNumbers, isDrum).map((n) => n.noteNumber)),
]

describe("createPreviewPhrase", () => {
  it("plays a chord in an octave that the instrument has", () => {
    expect(noteNumbersOf(range(0, 127), false)).toEqual([60, 64, 67, 72])
    expect(noteNumbersOf(range(28, 55), false)).toEqual([36, 40, 43, 48])
  })

  it("plays a beat on a drum kit", () => {
    expect(noteNumbersOf(range(35, 81), true)).toEqual([36, 42, 38])
  })

  it("plays the sounds there are when they do not fit", () => {
    expect(noteNumbersOf([57, 60, 62], false)).toEqual([57, 60, 62])
    expect(noteNumbersOf(range(60, 100), true)).toHaveLength(8)
    expect(createPreviewPhrase([], true)).toEqual([])
  })
})
