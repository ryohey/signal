import { ValueEventType } from "@signal-app/control-editor"
import { MIDIControlEvents } from "midifile-ts"

export type ControlMode =
  { type: "velocity" } | { type: "lyrics" } | ValueEventType

export const controlModeKey = (controlMode: ControlMode) => {
  switch (controlMode.type) {
    case "velocity":
      return "velocity"
    case "lyrics":
      return "lyrics"
    case "pitchBend":
      return "pitchBend"
    case "controller":
      return `controller-${controlMode.controllerType}`
  }
}

export const isEqualControlMode = (a: ControlMode, b: ControlMode) => {
  switch (a.type) {
    case "velocity":
    case "lyrics":
    case "pitchBend":
      return a.type === b.type
    case "controller":
      switch (b.type) {
        case "velocity":
        case "lyrics":
        case "pitchBend":
          return false
        case "controller":
          return ValueEventType.equals(a, b)
      }
  }
}

export const defaultControlModes: ControlMode[] = [
  {
    type: "velocity",
  },
  {
    type: "pitchBend",
  },
  {
    type: "controller",
    controllerType: MIDIControlEvents.MSB_MAIN_VOLUME,
  },
  {
    type: "controller",
    controllerType: MIDIControlEvents.MSB_PAN,
  },
  {
    type: "controller",
    controllerType: MIDIControlEvents.MSB_EXPRESSION,
  },
  {
    type: "controller",
    controllerType: MIDIControlEvents.SUSTAIN,
  },
  {
    type: "controller",
    controllerType: MIDIControlEvents.MSB_MODWHEEL,
  },
  {
    type: "lyrics",
  },
]

export interface StoredControlModes {
  // Tabs that were added to the app after the list was stored are missing in
  // it without the user having removed them. Not set before the lyrics tab.
  version?: number
  controlModes: ControlMode[]
}

const STORED_VERSION = 1

export const storeControlModes = (
  controlModes: ControlMode[],
): StoredControlModes => ({ version: STORED_VERSION, controlModes })

export const restoreControlModes = ({
  version = 0,
  controlModes,
}: StoredControlModes): ControlMode[] =>
  version < 1 && !controlModes.some((mode) => mode.type === "lyrics")
    ? [...controlModes, { type: "lyrics" }]
    : controlModes
