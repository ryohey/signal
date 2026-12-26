import type {
  InstrumentReference,
  SF1Instrument,
  SF1SoundFont,
} from "@signal-app/sf1"

/**
 * The name to show and to store in the song. An instrument that is alone in
 * its SoundFont is often just called "Instrument".
 */
export const getInstrumentTitle = (
  instrument: SF1Instrument,
  instruments: readonly SF1Instrument[],
  soundFont: SF1SoundFont,
) => (instruments.length === 1 ? soundFont.name : instrument.name)

export const createReference = (
  instrument: SF1Instrument,
  instruments: readonly SF1Instrument[],
  soundFont: SF1SoundFont,
): InstrumentReference => ({
  sha256: instrument.sha256,
  registry: { font: soundFont.id, instrument: instrument.id },
  title: getInstrumentTitle(instrument, instruments, soundFont),
  font: soundFont.name,
})
