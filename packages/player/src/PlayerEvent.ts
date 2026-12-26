import type { AnyEvent } from "midifile-ts"
import type { SF1InstrumentEvent } from "./SF1InstrumentEvent.js"
import type { DistributiveOmit } from "./types.js"

export type PlayerEventOf<T> = DistributiveOmit<T, "deltaTime"> & {
  tick: number
  trackId: number | null
}

export type PlayerEvent = PlayerEventOf<AnyEvent | SF1InstrumentEvent>
