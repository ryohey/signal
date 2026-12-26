import {
  bpmToUSecPerBeat,
  type FeatureOf,
  type NoteEvent,
  type TickProvider,
  type Track,
  type TrackEvent,
} from "@signal-app/core"

export type NewEventKind =
  "note" | "controller" | "programChange" | "pitchBend" | "setTempo"

export type NewNoteAttributes = Pick<NoteEvent, "velocity" | "duration">

type NewEvent = TickProvider & FeatureOf<TrackEvent>

const MIDDLE_C = 60
const MODULATION = 1
const PITCH_BEND_CENTER = 8192
const DEFAULT_BPM = 120

// Apart from notes, a new event does not change the sound until it is edited:
// it repeats what is in effect at the tick, or has the initial value.
export const createNewEvent =
  (kind: NewEventKind, tick: number, noteAttributes: NewNoteAttributes) =>
  (track: Pick<Track, "getProgramChangeEvent" | "getTempo">): NewEvent => {
    switch (kind) {
      case "note":
        return {
          type: "channel",
          subtype: "note",
          tick,
          noteNumber: MIDDLE_C,
          ...noteAttributes,
        }
      case "controller":
        return {
          type: "channel",
          subtype: "controller",
          tick,
          controllerType: MODULATION,
          value: 0,
        }
      case "programChange":
        return {
          type: "channel",
          subtype: "programChange",
          tick,
          value: track.getProgramChangeEvent(tick)?.value ?? 0,
        }
      case "pitchBend":
        return {
          type: "channel",
          subtype: "pitchBend",
          tick,
          value: PITCH_BEND_CENTER,
        }
      case "setTempo":
        return {
          type: "meta",
          subtype: "setTempo",
          tick,
          microsecondsPerBeat: Math.floor(
            bpmToUSecPerBeat(track.getTempo(tick) ?? DEFAULT_BPM),
          ),
        }
    }
  }
