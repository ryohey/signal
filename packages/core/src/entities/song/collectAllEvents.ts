import type { SF1InstrumentEvent } from "@signal-app/player"
import type { AnyChannelEvent } from "midifile-ts"
import { deassemble as deassembleNote } from "../../midi/noteAssembler"
import { sortForOutput } from "../event/outputOrder"
import { getSF1Reference } from "../event/sf1Reference"
import type { TrackEvent } from "../event/TrackEvent"
import type { Track, TrackId } from "../track/Track"

type CollectableEvent = (AnyChannelEvent | SF1InstrumentEvent) & {
  tick: number
  trackId: TrackId
}

type CollectableEventOf<T extends AnyChannelEvent> = T & {
  tick: number
  trackId: TrackId
}

// In a file, an sf1 instrument is a text without a channel of its own
const toPlayableEvent = (e: TrackEvent) => {
  const reference = getSF1Reference(e)
  return reference === undefined
    ? e
    : {
        type: "sf1Instrument" as const,
        sha256: reference.sha256,
        tick: e.tick,
      }
}

export const convertTrackEvents = (
  events: readonly TrackEvent[],
  channel: number | undefined,
  trackId: TrackId,
) =>
  events
    .filter((e) => !(e.isRecording === true))
    .flatMap((e) => deassembleNote(e))
    .map((e) => (channel === undefined ? e : toPlayableEvent(e as TrackEvent)))
    .map(
      (e) =>
        ({
          ...e,
          channel,
          trackId,
        }) as CollectableEventOf<AnyChannelEvent>,
    )

export const collectAllEvents = (
  tracks: readonly Track[],
): CollectableEvent[] =>
  tracks.flatMap((t) =>
    convertTrackEvents(sortForOutput(t.events), t.channel, t.id),
  )
