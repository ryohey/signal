import { isEqual, omit } from "lodash-es"
import { isDevelopment } from "../../../helpers/isDevelopment"
import { isLyricsEvent, isNoteEvent } from "../../event/identify"
import type { TrackEvent } from "../../event/TrackEvent"
import { validateMidiEvent } from "../../event/validate"
import { getEventById, getLinkedLyrics } from "../queries"
import type { TrackEventsMutator, TrackEventsMutatorContext } from "./type"

// Removes the lyric of a note together with the note
export const removeEvent =
  (id: number): TrackEventsMutator =>
  (events) => {
    getLinkedLyrics(id)(events).forEach((lyric) => {
      events.remove(lyric.id)
    })
    events.remove(id)
  }

// A lyric that is put on another tick than its note is on its own from then on
const unlinkMovedLyric =
  <T extends TrackEvent>(event: T) =>
  (events: TrackEventsMutatorContext): T => {
    if (!isLyricsEvent(event) || event.noteId === undefined) {
      return event
    }
    const note = getEventById(event.noteId)(events)
    return note?.tick === event.tick ? event : { ...event, noteId: undefined }
  }

// Moves the lyric of a note together with the note
export const updateEvent =
  <T extends TrackEvent>(
    id: number,
    obj: Partial<T>,
  ): TrackEventsMutator<T | null> =>
  (events) => {
    const anObj = getEventById(id)(events)
    if (anObj === undefined) {
      console.warn(`unknown id: ${id}`)
      return null
    }
    // Left out as in addEvent, so writing the same values is no change
    const newObj = unlinkMovedLyric({
      ...anObj,
      ...omit(obj, ["deltaTime", "channel"]),
    })(events)
    if (isEqual(newObj, anObj)) {
      return null
    }
    const lyrics =
      isNoteEvent(anObj) && anObj.tick !== newObj.tick
        ? getLinkedLyrics(id)(events)
        : []
    events.update(id, newObj)
    lyrics.forEach((lyric) => {
      events.update(lyric.id, { tick: newObj.tick })
    })

    if (isDevelopment()) {
      validateMidiEvent(newObj)
    }

    return newObj as T
  }

export const addEvent =
  <T extends TrackEvent>(
    e: Omit<T, "id"> & { subtype?: string },
  ): TrackEventsMutator<T> =>
  (events) => {
    if (!("tick" in e) || Number.isNaN(e.tick)) {
      throw new Error("invalid event is added")
    }
    if ("subtype" in e && e.subtype === "endOfTrack") {
      throw new Error("endOfTrack event is added")
    }
    const newEvent = events.create({
      ...omit(e, ["deltaTime", "channel"]),
    } as T) as T
    if (isDevelopment()) {
      validateMidiEvent(newEvent)
    }
    return newEvent
  }
