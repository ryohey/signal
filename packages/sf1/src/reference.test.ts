import { describe, expect, it } from "vitest"
import {
  formatMidiText,
  formatReference,
  parseMidiText,
  parseReference,
} from "./reference"
import vectors from "./reference-vectors.json"

// reference-vectors.json is test/reference-vectors.json of
// https://github.com/sf1-registry/soundfonts
const { references, midiTexts } = vectors

describe("reference", () => {
  it.each(references.valid)("reads: $name", ({ text, value, readOnly }) => {
    expect(parseReference(text)).toEqual(value)
    if (readOnly) {
      expect(() => formatReference(value)).toThrow("needs a title")
      return
    }
    expect(parseReference(formatReference(value))).toEqual(value)
  })

  it.each(references.invalid)("refuses: $name", ({ text }) => {
    expect(parseReference(text)).toBeNull()
  })

  it.each(midiTexts.valid)("reads text event: $name", ({ text, channel }) => {
    const value = parseMidiText(text)
    expect(value?.channel).toBe(channel)
    expect(value && formatMidiText(value)).toBe(text)
  })

  it.each(midiTexts.invalid)("refuses text event: $name", ({ text }) => {
    expect(parseMidiText(text)).toBeNull()
  })
})
