import type { SF1Instrument } from "@signal-app/sf1"
import { describe, expect, it } from "vitest"
import { getFallbackProgram } from "./fallbackProgram"

const instrument = (props: Partial<SF1Instrument>): SF1Instrument => ({
  id: "",
  name: "",
  file: "",
  size: 0,
  sha256: "",
  isDrum: false,
  bank: 0,
  program: 0,
  ...props,
})

const generalMIDI = Array.from({ length: 128 }, (_, program) =>
  instrument({ program }),
)

describe("getFallbackProgram", () => {
  it("uses the program of a General MIDI SoundFont", () => {
    const get = (props: Partial<SF1Instrument>) =>
      getFallbackProgram(instrument(props), generalMIDI, "GM", false)
    expect(get({ name: "Harp", program: 5 })).toBe(5)
    expect(get({ name: "Fantasia", program: 5, bank: 8 })).toBe(5)
    expect(get({ name: "Harp MT", program: 5, bank: 127 })).toBe(46)
    expect(get({ name: "Unknown MT", program: 5, bank: 127 })).toBeUndefined()
  })

  it.each([
    ["Instrument", "FreePats Concert Harp", 46],
    ["Instrument", "FreePats Kalimba", 108],
    ["Natural Deep Bass", "Natural Deep Bass", 32],
    ["Synth Bass 1", "FreePats Synth Bass 1", 38],
    ["Grand Piano", "YDP Grand Piano", 0],
    ["Classical guitar", "FreePats Spanish Classical Guitar", 24],
    ["Goblins", "FreePats Synth Goblins", undefined],
  ])("guesses from the name: %s of %s", (name, fontName, program) => {
    const only = instrument({ name })
    expect(getFallbackProgram(only, [only], fontName, false)).toBe(program)
  })

  it("picks a drum kit for a rhythm track", () => {
    const get = (props: Partial<SF1Instrument>) =>
      getFallbackProgram(instrument(props), generalMIDI, "GM", true)
    expect(get({ isDrum: true, program: 40 })).toBe(40)
    expect(get({ isDrum: true, program: 3 })).toBe(0)
  })
})
