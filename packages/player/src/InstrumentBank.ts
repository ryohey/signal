import { setPresetAddress } from "./setPresetAddress.js"

/** An instrument with its own SoundFont file, for a rhythm channel or not */
export interface InstrumentKey {
  sha256: string
  isDrum: boolean
}

export interface LoadedInstrument extends InstrumentKey {
  id: string
  /** Where the synth for single instruments has it */
  program: number
  /** The SoundFont file, changed to have the instrument at the program */
  data: ArrayBuffer
}

const MELODIC_PROGRAMS = 128
// In XG mode, the synth plays another kit for drum kits from 49 on
const DRUM_PROGRAMS = 49

const idOf = ({ sha256, isDrum }: InstrumentKey) =>
  `${sha256}:${isDrum ? "drum" : "melodic"}`

/** Gives every loaded instrument a program number of its own. */
export class InstrumentBank {
  private readonly items = new Map<string, LoadedInstrument>()

  get instruments(): readonly LoadedInstrument[] {
    return [...this.items.values()]
  }

  find(key: InstrumentKey): LoadedInstrument | undefined {
    return this.items.get(idOf(key))
  }

  add(key: InstrumentKey, data: ArrayBuffer): LoadedInstrument {
    const program = this.findFreeProgram(key.isDrum)
    if (program === undefined) {
      throw new Error("Too many instruments")
    }
    const { sha256, isDrum } = key
    const instrument: LoadedInstrument = {
      sha256,
      isDrum,
      id: idOf(key),
      program,
      data: setPresetAddress(data, program, isDrum),
    }
    this.items.set(instrument.id, instrument)
    return instrument
  }

  remove(instrument: LoadedInstrument) {
    this.items.delete(instrument.id)
  }

  private findFreeProgram(isDrum: boolean): number | undefined {
    const used = new Set(
      this.instruments.filter((i) => i.isDrum === isDrum).map((i) => i.program),
    )
    const size = isDrum ? DRUM_PROGRAMS : MELODIC_PROGRAMS
    return Array.from({ length: size }, (_, i) => i).find((i) => !used.has(i))
  }
}
