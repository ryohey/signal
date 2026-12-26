import type { InstrumentReference } from "@signal-app/sf1"

/**
 * The sound a channel plays: a program change together with the bank select
 * (CC#0 and CC#32) values in effect when it is sent.
 */
export interface Patch {
  programNumber: number
  bankMSB: number
  bankLSB: number
  // Plays instead of the program where it is available. The program is then a
  // similar sound for everything else, such as MIDI devices.
  sf1?: InstrumentReference | undefined
}
