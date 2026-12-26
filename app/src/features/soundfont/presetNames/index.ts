import type { SoundFontPreset } from "@signal-app/player"
import localization from "../../../localize/localization"
import type { Language } from "../../../localize/useLocalization"
import { gmProgramNames } from "../../../midi/GM"
import A320U from "./A320U.json"

type LocalizedName = Record<Language, string>

/**
 * Localized preset names of one SoundFont, keyed by
 * "bank MSB:bank LSB:program number".
 */
export interface PresetNames {
  // The name stored in the SoundFont file, which tells whether it applies
  soundFontName: string
  melodic: Partial<Record<string, LocalizedName>>
  drum: Partial<Record<string, LocalizedName>>
}

const definitions: readonly PresetNames[] = [A320U]

/**
 * The localized name of a preset, or the name in the SoundFont when there is no
 * definition for it.
 */
export function getPresetName(
  soundFontName: string,
  preset: SoundFontPreset,
  language: Language,
): string {
  const definition = definitions.find((d) => d.soundFontName === soundFontName)
  // A320U uses the GM names in bank zero and lacks Blown Bottle (76).
  if (
    definition === A320U &&
    !preset.isDrum &&
    preset.bankMSB === 0 &&
    preset.bankLSB === 0 &&
    preset.programNumber !== 76
  ) {
    const name = gmProgramNames[preset.programNumber]
    return name === undefined ? preset.name : localization[language][name]
  }
  const names = preset.isDrum ? definition?.drum : definition?.melodic
  const key = `${preset.bankMSB}:${preset.bankLSB}:${preset.programNumber}`
  return names?.[key]?.[language] ?? preset.name
}
