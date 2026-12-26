import { MIDIControlEventNames, MIDIControlEvents } from "midifile-ts"
import type { FC } from "react"
import { Localized } from "../../../localize/useLocalization"
import type { ControlMode } from "../entities/ControlMode"

export const ControlName: FC<{ mode: ControlMode }> = ({ mode }) => {
  switch (mode.type) {
    case "velocity":
      return <Localized name="velocity" />
    case "lyrics":
      return <Localized name="lyrics" />
    case "pitchBend":
      return <Localized name="pitch-bend" />
    case "controller":
      switch (mode.controllerType) {
        case MIDIControlEvents.MSB_MAIN_VOLUME:
          return <Localized name="volume" />
        case MIDIControlEvents.MSB_PAN:
          return <Localized name="panpot" />
        case MIDIControlEvents.MSB_EXPRESSION:
          return <Localized name="expression" />
        case MIDIControlEvents.SUSTAIN:
          return <Localized name="hold-pedal" />
        default:
          return (
            <span>
              {MIDIControlEventNames[mode.controllerType] === "Undefined"
                ? `CC${mode.controllerType}`
                : MIDIControlEventNames[mode.controllerType]}
            </span>
          )
      }
  }
}
