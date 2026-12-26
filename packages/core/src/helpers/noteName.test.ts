import { describe, expect, it } from "vitest"
import { noteNameToNumber, noteNameWithOctString } from "./noteName"

describe("noteName", () => {
  it("reads every name it writes", () => {
    for (let noteNumber = 0; noteNumber < 128; noteNumber++) {
      expect(noteNameToNumber(noteNameWithOctString(noteNumber))).toBe(
        noteNumber,
      )
    }
  })

  it("accepts small letters and flats", () => {
    expect(noteNameToNumber("c4")).toBe(60)
    expect(noteNameToNumber("Bb3")).toBe(58)
    expect(noteNameToNumber("bb3")).toBe(58)
    expect(noteNameToNumber("Cb4")).toBe(59)
  })

  it("returns null for anything else", () => {
    for (const text of ["", "C", "H4", "60", "C4x"]) {
      expect(noteNameToNumber(text)).toBeNull()
    }
  })
})
