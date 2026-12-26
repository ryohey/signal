import {
  bpmToUSecPerBeat,
  noteNameToNumber,
  noteNameWithOctString,
  type TrackEvent,
  uSecPerBeatToBPM,
} from "@signal-app/core"
import { clamp, flow } from "lodash-es"
import { MIDIControlEventNames } from "midifile-ts"

export interface EventInputProp {
  type: "text" | "number"
  value: string
}

export type EventValueUpdator = {
  // null means no update
  update: (value: string) => Record<string, unknown> | null
}

// Abstraction Layer for describing how a TrackEvent's fields should be
// displayed and edited, independent of the event's own subtype union.
export type EventController = {
  name: string
  // The pitch of a note, or the number of a controller
  number?: EventInputProp & EventValueUpdator
  gate?: EventInputProp & EventValueUpdator
  value?: EventInputProp & EventValueUpdator
}

export function getEventController<T extends TrackEvent>(
  e: T,
): EventController {
  switch (e.type) {
    case "channel":
      switch (e.subtype) {
        case "controller":
          return {
            name:
              controllerTypeString(e.controllerType) ?? `CC${e.controllerType}`,
            number: {
              type: "number",
              value: e.controllerType.toFixed(0),
              update: intConverter(0, 127, (controllerType) => ({
                controllerType,
              })),
            },
            value: {
              type: "number",
              value: e.value.toFixed(0),
              update: intConverter(0, 127, (value) => ({ value })),
            },
          }
        case "note":
          return {
            name: "Note",
            number: {
              type: "text",
              value: noteNameWithOctString(e.noteNumber),
              update: flow(
                parseNoteNumber,
                optional((noteNumber) => ({ noteNumber })),
              ),
            },
            value: {
              type: "number",
              value: e.velocity.toFixed(0),
              update: intConverter(1, 127, (velocity) => ({ velocity })),
            },
            gate: {
              type: "number",
              value: e.duration.toFixed(0),
              update: intConverter(0, Infinity, (duration) => ({ duration })),
            },
          }
        case "programChange":
          return {
            name: "Program Change",
            value: {
              type: "number",
              value: e.value.toFixed(0),
              update: intConverter(0, 127, (value) => ({ value })),
            },
          }
        case "pitchBend":
          return {
            name: "Pitch Bend",
            value: {
              type: "number",
              value: e.value.toFixed(0),
              update: intConverter(0, 16383, (value) => ({ value })),
            },
          }
        default:
          return { name: e.subtype }
      }
    case "meta":
      switch (e.subtype) {
        case "trackName":
          return {
            name: "Track Name",
            value: {
              type: "text",
              value: e.text,
              update: (text) => ({ text }),
            },
          }
        case "midiChannelPrefix":
          return {
            name: "MIDI Channel Prefix",
            value: {
              type: "number",
              value: e.value.toFixed(0),
              update: intConverter(0, 127, (value) => ({ value })),
            },
          }
        case "setTempo":
          return {
            name: "Tempo",
            value: {
              type: "number",
              value: uSecPerBeatToBPM(e.microsecondsPerBeat).toFixed(3),
              update: flow(
                parseInt,
                createClamp(1, 512),
                bpmToUSecPerBeat,
                Math.floor,
                nanToNull,
                optional((microsecondsPerBeat) => ({ microsecondsPerBeat })),
              ),
            },
          }
        default:
          return { name: e.subtype }
      }
    case "dividedSysEx":
    case "sysEx":
      return { name: e.type }
    default:
      return { name: "Unknown" }
  }
}

function controllerTypeString(controllerType: number): string {
  return MIDIControlEventNames[controllerType]
}

// Accepts a note name such as C#4, or a note number
const parseNoteNumber = (text: string): number | null => {
  const trimmed = text.trim()
  const value = /^\d+$/.test(trimmed)
    ? parseInt(trimmed, 10)
    : noteNameToNumber(trimmed)
  return value === null ? null : clamp(value, 0, 127)
}

const nanToNull = (value: number) => {
  if (Number.isNaN(value)) {
    return null
  }
  return value
}

const createClamp = (min: number, max: number) => (value: number) =>
  clamp(value, min, max)

const optional =
  <T, S>(fn: (value: T) => S) =>
  (value: T | null) => {
    if (value === null) {
      return null
    }
    return fn(value)
  }

const intConverter = <T>(
  minValue: number,
  maxValue: number,
  fn: (value: number) => T,
) => flow(parseInt, createClamp(minValue, maxValue), nanToNull, optional(fn))
