import { SoundFont } from "@signal-app/player"
import { readFileSync } from "fs"
import path from "path"
import { beforeAll, describe, expect, it } from "vitest"
import localization from "../../../localize/localization"
import { gmProgramNames } from "../../../midi/GM"
import A320U from "./A320U.json"
import { getPresetName } from "./index"

const melodic = (programNumber: number, bankMSB = 0, bankLSB = 0) => ({
  programNumber,
  bankMSB,
  bankLSB,
})

describe("A320U preset names", () => {
  let soundFont: SoundFont
  const ukulele = {
    ...melodic(24, 8),
    name: "Ukulele in the file",
    isDrum: false,
    isGMGSDrum: false,
  }

  beforeAll(async () => {
    const file = readFileSync(
      path.resolve(
        __dirname,
        "../../../../../electron/assets/soundfonts/A320U.sf2",
      ),
    )
    soundFont = await SoundFont.load(new Uint8Array(file).buffer)
  })

  it("has a name in every language for exactly the presets it contains", () => {
    const keys = (isDrum: boolean) =>
      soundFont.parsed.presets
        .filter((p) => p.isDrum === isDrum)
        .map((p) => `${p.bankMSB}:${p.bankLSB}:${p.program}`)
        .sort()

    expect(A320U.soundFontName).toBe(soundFont.name)
    const gmKeys = Object.keys(gmProgramNames)
      .filter((program) => program !== "76")
      .map((program) => `0:0:${program}`)
    expect([...gmKeys, ...Object.keys(A320U.melodic)].sort()).toEqual(
      keys(false),
    )
    expect(Object.keys(A320U.drum).sort()).toEqual(keys(true))

    const languages = Object.keys(localization).sort()
    for (const names of [
      ...Object.values(A320U.melodic),
      ...Object.values(A320U.drum),
    ]) {
      expect(Object.keys(names).sort()).toEqual(languages)
      expect(Object.values(names).every((n) => n.trim() !== "")).toBe(true)
    }
  })

  it("shares GM translations only for the melodic presets in bank zero", () => {
    const piano = { ...ukulele, ...melodic(0) }
    expect(getPresetName(soundFont.name, piano, "ja")).toBe(
      localization.ja["Acoustic Grand Piano"],
    )
    expect(getPresetName("Other", piano, "ja")).toBe(piano.name)
    expect(
      getPresetName(soundFont.name, { ...piano, programNumber: 76 }, "ja"),
    ).toBe(piano.name)
    expect(
      getPresetName(soundFont.name, { ...piano, isDrum: true }, "ja"),
    ).toBe("スタンダードドラムキット")
  })

  it("localizes bank variations", () => {
    expect(getPresetName(soundFont.name, ukulele, "ja")).toBe("ウクレレ")
    expect(getPresetName(soundFont.name, ukulele, "en")).toBe("Ukulele")
  })

  it("uses the name in the SoundFont when there is no definition", () => {
    expect(getPresetName("Other", ukulele, "ja")).toBe(ukulele.name)
    expect(
      getPresetName(soundFont.name, { ...ukulele, bankMSB: 99 }, "ja"),
    ).toBe(ukulele.name)
  })

  it("tells which patches the SoundFont lacks", () => {
    expect(soundFont.hasPreset(melodic(75), false)).toBe(true)
    // A320U has no Blown Bottle and plays an MT-32 preset instead
    expect(soundFont.hasPreset(melodic(76), false)).toBe(false)
    expect(soundFont.selectPreset(melodic(76), false)?.bankMSB).toBe(127)
    expect(soundFont.hasPreset(melodic(40, 8), false)).toBe(false)
    // The bank LSB only picks a Sound Canvas map
    expect(soundFont.hasPreset(melodic(4, 8, 3), false)).toBe(true)
    expect(soundFont.hasPreset(melodic(0), true)).toBe(true)
    expect(soundFont.hasPreset(melodic(1), true)).toBe(false)
  })
})
