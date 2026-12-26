import { flow, partition } from "lodash-es"
import { isNotUndefined } from "../../../helpers"
import { isLyricsEvent } from "../../event/identify"
import { getRedundantEvents } from "../../event/selectors"
import type { TrackEvent } from "../../event/TrackEvent"
import { getAll, getEventById } from "../queries"
import { combineMutators } from "./higherOrder"
import { addEvent, removeEvent, updateEvent } from "./primitives"
import type { TrackEventsMutator } from "./type"

export const updateEvents =
  (updates: readonly Partial<TrackEvent>[]): TrackEventsMutator =>
  (events) => {
    // Lyrics come last, so one that moves along with its note stays linked
    const [lyrics, others] = partition(updates, ({ id }) => {
      const event = id !== undefined ? getEventById(id)(events) : undefined
      return event !== undefined && isLyricsEvent(event)
    })
    combineMutators(
      ...[...others, ...lyrics].flatMap((update) =>
        update.id !== undefined ? [updateEvent(update.id, update)] : [],
      ),
    )(events)
  }

export const addEvents = <T extends TrackEvent>(
  newEvents: readonly Omit<T, "id">[],
): TrackEventsMutator<T[]> =>
  combineMutators(
    ...newEvents.map((event) => addEvent<T>(event)).filter(isNotUndefined),
  )

export const removeEvents = (ids: readonly number[]): TrackEventsMutator =>
  combineMutators(...ids.map(removeEvent))

export const createOrUpdate =
  <T extends TrackEvent>(
    newEvent: Omit<T, "id"> & { subtype?: string; controllerType?: number },
  ): TrackEventsMutator<T> =>
  (events) => {
    const redundantEvents = flow(getAll(), getRedundantEvents(newEvent))(events)

    if (redundantEvents.length > 0) {
      redundantEvents.forEach((event) => {
        updateEvent(event.id, { ...newEvent, id: event.id } as Partial<T>)(
          events,
        )
      })
      return redundantEvents[0] as T
    }

    return addEvent(newEvent)(events)
  }

export const updateOrAdd =
  <T extends TrackEvent>(
    findEvent: (events: readonly TrackEvent[]) => T | undefined,
    newEvent: Omit<T, "id"> & { subtype?: string; tick?: number },
  ): TrackEventsMutator<T | null> =>
  (events) => {
    const event = flow(getAll(), findEvent)(events)
    if (event !== undefined) {
      const { tick: _tick, ...update } = newEvent
      return updateEvent<T>(event.id, update as Partial<T>)(events)
    }
    return addEvent<T>(newEvent)(events)
  }
