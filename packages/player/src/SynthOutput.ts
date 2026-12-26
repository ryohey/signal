import type { AnyChannelEvent, AnySysExEvent } from "midifile-ts"
import type { SF1InstrumentEvent } from "./SF1InstrumentEvent.js"
import type { DistributiveOmit } from "./types.js"

export type SendableEvent =
  | DistributiveOmit<AnySysExEvent | AnyChannelEvent, "deltaTime">
  | SF1InstrumentEvent

export interface SynthOutput {
  activate(): void
  sendEvent(
    event: SendableEvent,
    delayTime: number,
    timestampNow: number,
    trackId?: number,
  ): void
}
