import { describe, expect, it } from "vitest"
import { InstrumentRouter, type RoutedEvent } from "./InstrumentRouter"
import type { SendableEvent } from "./SynthOutput"

const programs: Record<string, number> = { harp: 3 }

const noteOn = (channel: number): SendableEvent => ({
  type: "channel",
  subtype: "noteOn",
  channel,
  noteNumber: 60,
  velocity: 100,
})
const noteOff = (channel: number): SendableEvent => ({
  type: "channel",
  subtype: "noteOff",
  channel,
  noteNumber: 60,
  velocity: 0,
})
const programChange = (channel: number): SendableEvent => ({
  type: "channel",
  subtype: "programChange",
  channel,
  value: 46,
})
const instrument = (channel: number, sha256 = "harp"): SendableEvent => ({
  type: "sf1Instrument",
  channel,
  sha256,
})
const controller = (controllerType: number): SendableEvent => ({
  type: "channel",
  subtype: "controller",
  channel: 0,
  controllerType,
  value: 1,
})
const sysEx = (...data: number[]): SendableEvent => ({ type: "sysEx", data })

const targets = (events: RoutedEvent[]) => events.map(([target]) => target)

const createRouter = () =>
  new InstrumentRouter((sha256, isDrum) =>
    isDrum ? undefined : programs[sha256],
  )

describe("InstrumentRouter", () => {
  it("plays a channel with the instrument until the next program change", () => {
    const router = createRouter()
    expect(targets(router.route(noteOn(0)))).toEqual(["soundFont"])
    expect(router.route(instrument(0))).toEqual([
      [
        "instruments",
        { type: "channel", subtype: "programChange", channel: 0, value: 3 },
      ],
    ])
    expect(targets(router.route(noteOn(0)))).toEqual(["instruments"])
    expect(targets(router.route(noteOn(1)))).toEqual(["soundFont"])
    router.route(programChange(0))
    expect(targets(router.route(noteOn(0)))).toEqual(["soundFont"])
  })

  it("leaves a missing instrument to the program change", () => {
    const router = createRouter()
    router.route(instrument(0))
    router.route(instrument(0, "unknown"))
    expect(targets(router.route(noteOn(0)))).toEqual(["soundFont"])
    router.route(instrument(9))
    expect(targets(router.route(noteOn(9)))).toEqual(["soundFont"])
  })

  it("ends notes and keeps the controllers in both synths", () => {
    const router = createRouter()
    const both = ["soundFont", "instruments"]
    expect(targets(router.route(noteOff(0)))).toEqual(both)
    expect(targets(router.route(controller(7)))).toEqual(both)
    // The instruments are all in bank 0
    expect(targets(router.route(controller(0)))).toEqual(["soundFont"])
    expect(targets(router.route(controller(32)))).toEqual(["soundFont"])
  })

  it("goes back to the SoundFont with a reset", () => {
    const router = createRouter()
    for (const reset of [
      sysEx(0x41, 0x10, 0x42, 0x12, 0x40, 0x00, 0x7f, 0x00, 0x41, 0xf7),
      sysEx(0x7e, 0x7f, 0x09, 0x01, 0xf7),
      sysEx(0x43, 0x10, 0x4c, 0x00, 0x00, 0x7e, 0x00, 0xf7),
    ]) {
      router.route(instrument(0))
      router.route(sysEx(0x7f, 0x7f, 0x04, 0x01, 0x00, 0x7f, 0xf7))
      expect(targets(router.route(noteOn(0)))).toEqual(["instruments"])
      router.route(reset)
      expect(targets(router.route(noteOn(0)))).toEqual(["soundFont"])
    }
  })
})
