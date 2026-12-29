import { partition } from "lodash-es"
import type { ControllerEvent } from "midifile-ts"
import {
  isControllerEvent,
  isLyricsEvent,
  isNoteEvent,
} from "../../event/identify"
import { getRetainedControllers } from "../../event/retainedControllers"
import type { TrackEvent, TrackEventOf } from "../../event/TrackEvent"
import type { Range } from "../../geometry/Range"
import { getAll } from "../queries"
import { addEvents, removeEvents, updateEvents } from "./composed"
import type { TrackEventsMutator } from "./type"

// Only the last one of each has an effect on what follows
const STATE_SUBTYPES: readonly string[] = [
  "programChange",
  "pitchBend",
  "channelAftertouch",
  "setTempo",
  "timeSignature",
  "keySignature",
]

// These describe a moment, so they go away together with it
const MOMENT_SUBTYPES: readonly string[] = [
  "noteAftertouch",
  "text",
  "lyrics",
  "marker",
  "cuePoint",
]

// These belong to the track rather than to a time
const TRACK_SUBTYPES: readonly string[] = ["trackName", "signal", "endOfTrack"]

const subtypeOf = (e: TrackEvent) => ("subtype" in e ? e.subtype : "")

/**
 * Moves everything from `tick` on later by `duration`. A note that is still
 * sounding at `tick` keeps its length. At the start of the song, the tempo,
 * instruments and other settings stay there, so they apply to the new time.
 */
export const insertTime =
  (tick: number, duration: number): TrackEventsMutator =>
  (events) => {
    updateEvents(
      getAll()(events)
        .filter(
          (e) =>
            e.tick >= tick &&
            (e.tick > 0 ||
              isNoteEvent(e) ||
              MOMENT_SUBTYPES.includes(subtypeOf(e))),
        )
        .map((e) => ({ id: e.id, tick: e.tick + duration })),
    )(events)
  }

/**
 * Removes the notes that start in the range and moves everything after it
 * earlier. A note that reaches into the range loses that part. Tempo,
 * instruments, controllers and other settings made in the range stay in
 * effect for what follows.
 */
export const deleteTime =
  ([start, end]: Range): TrackEventsMutator =>
  (events) => {
    const length = end - start
    if (length <= 0) {
      return
    }
    const all = [...getAll()(events)]
    const removed = all.filter((e) => e.tick >= start && e.tick < end)
    const atEnd = all.filter((e) => e.tick === end)
    const isLastState = (e: TrackEvent) =>
      e ===
      [...removed, ...atEnd].findLast((o) => subtypeOf(o) === subtypeOf(e))

    // Written again together with those at the end of the range, because
    // registered parameters depend on the order
    const controllers = removed.some(isControllerEvent)
      ? [...removed, ...atEnd].filter(isControllerEvent)
      : []
    const retained = getRetainedControllers(controllers).map(
      ({ id: _, ...e }) => ({ ...e, tick: start }),
    )

    const moved = removed.filter((e) =>
      STATE_SUBTYPES.includes(subtypeOf(e))
        ? isLastState(e)
        : !isNoteEvent(e) &&
          !isControllerEvent(e) &&
          !isLyricsEvent(e) &&
          !MOMENT_SUBTYPES.includes(subtypeOf(e)),
    )
    const movedIds = new Set(moved.map((e) => e.id))

    const shortened = all
      .filter(isNoteEvent)
      .filter((e) => e.tick < start && e.tick + e.duration > start)
      .map((e) => ({
        id: e.id,
        duration: e.duration - (Math.min(e.tick + e.duration, end) - start),
      }))

    removeEvents([
      ...removed.filter((e) => !movedIds.has(e.id)).map((e) => e.id),
      ...controllers.map((e) => e.id),
    ])(events)
    updateEvents([
      ...shortened,
      ...moved.map((e) => ({ id: e.id, tick: start })),
      ...getAll()(events)
        .filter((e) => e.tick >= end)
        .map((e) => ({ id: e.id, tick: e.tick - length })),
    ])(events)
    addEvents<TrackEventOf<ControllerEvent>>(retained)(events)
  }

/**
 * Removes every event in the range, settings included, and moves everything
 * after it earlier. A note that starts before the range is left as it is, even
 * when it reaches into the range. The name and the color of the track stay.
 *
 * A range at the start of the song is where the tempo, instruments and other
 * settings of the whole song are made, so there they stay in effect.
 */
export const deleteTimeWithAllEvents =
  ([start, end]: Range): TrackEventsMutator =>
  (events) => {
    const length = end - start
    if (length <= 0) {
      return
    }
    if (start <= 0) {
      deleteTime([start, end])(events)
      return
    }
    const [removed, kept] = partition(
      getAll()(events).filter((e) => e.tick >= start),
      (e) => e.tick < end && !TRACK_SUBTYPES.includes(subtypeOf(e)),
    )
    removeEvents(removed.map((e) => e.id))(events)
    updateEvents(
      kept.map((e) => ({ id: e.id, tick: Math.max(start, e.tick - length) })),
    )(events)
  }
