import { MIDIControlEvents } from "midifile-ts"
import type { SendableEvent } from "./SynthOutput.js"

export type MIDISendableEvent = Exclude<
  SendableEvent,
  { type: "sf1Instrument" }
>

/** "soundFont": plays the SoundFont, "instruments": plays the single instruments */
export type RouteTarget = "soundFont" | "instruments"

export type RoutedEvent = [RouteTarget, MIDISendableEvent]

/** Program of an instrument in the synth for single instruments, if it is loaded */
export type FindInstrumentProgram = (
  sha256: string,
  isDrum: boolean,
) => number | undefined

const RHYTHM_CHANNEL = 9

export const isRhythmChannel = (channel: number) => channel === RHYTHM_CHANNEL

const startsWith = (data: readonly number[], prefix: readonly number[]) =>
  prefix.every((value, i) => data[i] === value)

// Without the 0xf0 in front. The device ID of the GS reset can differ.
const isReset = ({ data }: { data: number[] }) =>
  // GS
  (startsWith(data, [0x41]) &&
    startsWith(data.slice(2), [0x42, 0x12, 0x40, 0x00, 0x7f])) ||
  // General MIDI
  (startsWith(data, [0x7e]) && startsWith(data.slice(2), [0x09])) ||
  // XG
  (startsWith(data, [0x43]) &&
    startsWith(data.slice(2), [0x4c, 0x00, 0x00, 0x7e]))

/**
 * Decides which of two synths plays each channel. The instruments have a synth
 * of their own, where the program numbers are free to tell them apart. A bank of
 * the main synth would not do, since a General MIDI reset in a song makes it
 * ignore bank select.
 */
export class InstrumentRouter {
  private readonly channels = new Set<number>()

  constructor(private readonly findProgram: FindInstrumentProgram) {}

  route(event: SendableEvent): RoutedEvent[] {
    if (event.type === "sf1Instrument") {
      const { channel, sha256 } = event
      const program = this.findProgram(sha256, isRhythmChannel(channel))
      if (program === undefined) {
        // The program change before it plays instead
        this.channels.delete(channel)
        return []
      }
      this.channels.add(channel)
      return [
        [
          "instruments",
          {
            type: "channel",
            subtype: "programChange",
            channel,
            value: program,
          },
        ],
      ]
    }

    if (event.type === "channel") {
      switch (event.subtype) {
        case "programChange":
          this.channels.delete(event.channel)
          return [["soundFont", event]]
        case "noteOn":
          return [
            [
              this.channels.has(event.channel) ? "instruments" : "soundFont",
              event,
            ],
          ]
        case "controller":
          if (
            event.controllerType === MIDIControlEvents.MSB_BANK ||
            event.controllerType === MIDIControlEvents.LSB_BANK
          ) {
            return [["soundFont", event]]
          }
          break
        default:
          break
      }
    }

    if (event.type === "sysEx" && isReset(event)) {
      this.channels.clear()
    }

    // Both keep their controllers up to date for when the channel changes to
    // the other one, and a note can end after that
    return [
      ["soundFont", event],
      ["instruments", event],
    ]
  }
}
