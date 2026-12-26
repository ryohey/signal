import { BasicSoundBank, SoundBankLoader } from "spessasynth_core"
import { describe, expect, it } from "vitest"
import { InstrumentBank } from "./InstrumentBank"

const createFile = async () => {
  await BasicSoundBank.ready
  const bank = await BasicSoundBank.getSampleSoundBankFile()
  return bank
}

const presetsOf = (data: ArrayBuffer) =>
  SoundBankLoader.fromArrayBuffer(data.slice(0)).presets.map((p) => ({
    program: p.program,
    bankMSB: p.bankMSB,
    isDrum: p.isGMGSDrum,
  }))

describe("InstrumentBank", () => {
  it("gives every instrument its own program", async () => {
    const file = await createFile()
    const bank = new InstrumentBank()
    const a = bank.add({ sha256: "a", isDrum: false }, file)
    const b = bank.add({ sha256: "b", isDrum: false }, file)
    const drum = bank.add({ sha256: "b", isDrum: true }, file)

    expect(presetsOf(a.data)).toEqual([
      { program: 0, bankMSB: 0, isDrum: false },
    ])
    expect(presetsOf(b.data)).toEqual([
      { program: 1, bankMSB: 0, isDrum: false },
    ])
    expect(presetsOf(drum.data)).toEqual([
      { program: 0, bankMSB: 0, isDrum: true },
    ])
    expect(bank.find({ sha256: "b", isDrum: true })).toBe(drum)

    bank.remove(a)
    expect(bank.find({ sha256: "a", isDrum: false })).toBeUndefined()
    expect(bank.add({ sha256: "c", isDrum: false }, file).program).toBe(0)
  })

  it("refuses files without an instrument", () => {
    const bank = new InstrumentBank()
    const key = { sha256: "a", isDrum: false }
    expect(() => bank.add(key, new ArrayBuffer(0))).toThrow()
    expect(() => bank.add(key, new ArrayBuffer(100))).toThrow()
    expect(bank.find(key)).toBeUndefined()
  })
})
