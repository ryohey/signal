import type {
  ControllerEvent,
  PitchBendEvent,
  ProgramChangeEvent,
  SetTempoEvent,
} from "midifile-ts"
import type { TrackEvent, TrackEventOf } from "./Song.js"

export const isProgramChangeEvent = (
  e: TrackEvent,
): e is TrackEventOf<ProgramChangeEvent> =>
  "subtype" in e && e.subtype === "programChange"

export const isPitchBendEvent = (
  e: TrackEvent,
): e is TrackEventOf<PitchBendEvent> =>
  "subtype" in e && e.subtype === "pitchBend"

export const isSetTempoEvent = (
  e: TrackEvent,
): e is TrackEventOf<SetTempoEvent> =>
  "subtype" in e && e.subtype === "setTempo"

export const isControllerEvent = (
  e: TrackEvent,
): e is TrackEventOf<ControllerEvent> =>
  "subtype" in e && e.subtype === "controller"

export const isControllerEventWithType =
  (controllerType: number) =>
  (e: TrackEvent): e is TrackEventOf<ControllerEvent> =>
    isControllerEvent(e) && e.controllerType === controllerType
