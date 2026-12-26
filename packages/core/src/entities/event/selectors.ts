import { flow, max, maxBy, min } from "lodash-es"
import { filter, isNotUndefined } from "../../helpers/array"
import {
  isControllerEvent,
  isControllerEventWithType,
  isEndOfTrackEvent,
  isNoteEvent,
  isPanEvent,
  isPitchBendEvent,
  isProgramChangeEvent,
  isRedundantEvents,
  isSetTempoEvent,
  isTimeSignatureEvent,
  isTrackNameEvent,
  isVolumeEvent,
} from "./identify"
import { getRetainedControllers } from "./retainedControllers"
import { isSF1ReferenceEvent } from "./sf1Reference"
import {
  isSignalTrackColorEvent,
  type SignalTrackColorEvent,
} from "./signalEvents"
import type { TrackEvent } from "./TrackEvent"

export const getLast = <T extends { tick: number }>(
  events: readonly T[],
): T | undefined => maxBy(events, (e) => e.tick)

export const isTickBefore =
  (tick: number) =>
  <T extends { tick: number }>(e: T) =>
    e.tick <= tick

export const getVolume = (tick: number) =>
  flow(filter(isVolumeEvent), filter(isTickBefore(tick)), getLast)

export const getPan = (tick: number) =>
  flow(filter(isPanEvent), filter(isTickBefore(tick)), getLast)

export const getTrackNameEvent = flow(filter(isTrackNameEvent), getLast)

export const getTempoEvent = (tick: number) =>
  flow(filter(isSetTempoEvent), filter(isTickBefore(tick)), getLast)

export const getTimeSignatureEvent = (tick: number) =>
  flow(filter(isTimeSignatureEvent), filter(isTickBefore(tick)), getLast)

export const getProgramChangeEvent = (tick: number) =>
  flow(filter(isProgramChangeEvent), filter(isTickBefore(tick)), getLast)

export const getControllerEventWithType = (
  controllerType: number,
  tick: number,
) =>
  flow(
    filter(isControllerEventWithType(controllerType)),
    filter(isTickBefore(tick)),
    getLast,
  )

export const getEndOfTrackEvent = flow(filter(isEndOfTrackEvent), getLast)

export const getTempo = (tick: number) => (events: readonly TrackEvent[]) => {
  const e = getTempoEvent(tick)(events)
  if (e === undefined) {
    return undefined
  }
  return 60000000 / e.microsecondsPerBeat
}

export const getColorEvent = (
  events: readonly TrackEvent[],
): SignalTrackColorEvent | undefined => {
  return events.filter(isSignalTrackColorEvent)[0]
}

// Collect events which will be retained in the synthesizer. The events must be
// ordered by tick, and the last one of the same tick counts.
export const getStatusEvents =
  (tick: number) => (events: readonly TrackEvent[]) => {
    const pastEvents = events.filter(isTickBefore(tick))
    const programChange = pastEvents.findLast(isProgramChangeEvent)
    const sf1Reference = pastEvents.findLast(isSF1ReferenceEvent)
    // A later program change ends it
    const isSF1InEffect =
      sf1Reference !== undefined &&
      sf1Reference.tick >= (programChange?.tick ?? 0)

    return [
      ...getRetainedControllers(pastEvents.filter(isControllerEvent)),
      pastEvents.findLast(isSetTempoEvent),
      programChange,
      isSF1InEffect ? sf1Reference : undefined,
      pastEvents.findLast(isPitchBendEvent),
    ].filter(isNotUndefined)
  }

export const getMaxTick = (events: readonly TrackEvent[]) => {
  let maxTick = 0
  // Use for loop instead of map/filter to avoid the error `Maximum call stack size exceeded`
  for (const e of events) {
    const tick = isNoteEvent(e) ? e.tick + e.duration : e.tick
    maxTick = Math.max(maxTick, tick)
  }
  return maxTick
}

export const getRedundantEvents =
  <T extends TrackEvent>(
    event: Omit<T, "id"> & { subtype?: string; controllerType?: number },
  ) =>
  (events: readonly TrackEvent[]) =>
    events.filter(isRedundantEvents(event))

export const getTickSpan = (events: readonly TrackEvent[]) => {
  const minTick = min(events.map((e) => e.tick)) ?? 0
  const maxTick = max(events.map((e) => e.tick)) ?? 0
  return maxTick - minTick
}
