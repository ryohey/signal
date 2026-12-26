import { type FC, useMemo } from "react"
import {
  Localized,
  useCurrentLanguage,
} from "../../../localize/useLocalization"
import { drumKitNames, gmProgramNames } from "../../../midi/GM"
import { useLoadedSoundFont } from "../../soundfont/hooks/useSoundFont"
import { getPresetName } from "../../soundfont/presetNames"

// Shows the name of the preset the loaded SoundFont plays for this patch.
// The General MIDI name is used until a SoundFont is loaded, and for a patch
// the SoundFont lacks, so the name stays the one the song asks for.
export const InstrumentName: FC<{
  isRhythmTrack: boolean
  programNumber: number
  bankMSB?: number
  bankLSB?: number
  // false shows the name stored in the SoundFont
  localized?: boolean
}> = ({
  isRhythmTrack,
  programNumber,
  bankMSB = 0,
  bankLSB = 0,
  localized = true,
}) => {
  const soundFont = useLoadedSoundFont()
  const language = useCurrentLanguage()
  const gmName = (isRhythmTrack ? drumKitNames : gmProgramNames)[programNumber]
  const presetName = useMemo(() => {
    const patch = { programNumber, bankMSB, bankLSB }
    if (
      soundFont === null ||
      ((!isRhythmTrack || gmName !== undefined) &&
        !soundFont.hasPreset(patch, isRhythmTrack))
    ) {
      return undefined
    }
    const preset = soundFont.selectPreset(patch, isRhythmTrack)
    if (preset === undefined || !localized) {
      return preset?.name
    }
    return getPresetName(soundFont.name, preset, language)
  }, [
    soundFont,
    language,
    gmName,
    programNumber,
    bankMSB,
    bankLSB,
    isRhythmTrack,
    localized,
  ])

  if (presetName !== undefined) {
    return <span>{presetName}</span>
  }
  return gmName === undefined ? null : <Localized name={gmName} />
}
