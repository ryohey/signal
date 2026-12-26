import { describe, expect, it } from "vitest"
import { sortForOutput } from "./outputOrder"
import type { TrackEvent } from "./TrackEvent"

describe("sortForOutput", () => {
  it("moves a bank select after a program change to just before it", () => {
    const events = [
      {
        id: 0,
        tick: 0,
        type: "channel",
        subtype: "note",
        noteNumber: 60,
        velocity: 100,
        duration: 10,
      },
      { id: 1, tick: 0, type: "channel", subtype: "programChange", value: 1 },
      {
        id: 2,
        tick: 0,
        type: "channel",
        subtype: "controller",
        controllerType: 0,
        value: 8,
      },
      {
        id: 3,
        tick: 10,
        type: "channel",
        subtype: "controller",
        controllerType: 7,
        value: 100,
      },
    ] as TrackEvent[]

    expect(sortForOutput(events).map((e) => e.id)).toEqual([2, 1, 0, 3])
  })

  it("does not move a bank select past a reset before the program change", () => {
    const events = [
      { id: 0, tick: 0, type: "sysEx", data: [0x41] },
      {
        id: 1,
        tick: 0,
        type: "channel",
        subtype: "controller",
        controllerType: 0,
        value: 8,
      },
      { id: 2, tick: 0, type: "channel", subtype: "programChange", value: 1 },
    ] as unknown as TrackEvent[]

    expect(sortForOutput(events).map((e) => e.id)).toEqual([0, 1, 2])
  })

  it("does not move a bank select past a reset after the program change", () => {
    const events = [
      { id: 0, tick: 0, type: "channel", subtype: "programChange", value: 1 },
      { id: 1, tick: 0, type: "sysEx", data: [0x41] },
      {
        id: 2,
        tick: 0,
        type: "channel",
        subtype: "controller",
        controllerType: 0,
        value: 8,
      },
    ] as unknown as TrackEvent[]

    expect(sortForOutput(events).map((e) => e.id)).toEqual([0, 1, 2])
  })

  describe("notes on the tick of a program change", () => {
    const note = (id: number, tick = 0) => ({
      id,
      tick,
      type: "channel",
      subtype: "note",
      noteNumber: 60,
      velocity: 100,
      duration: 10,
    })
    const programChange = (id: number, tick = 0) => ({
      id,
      tick,
      type: "channel",
      subtype: "programChange",
      value: 1,
    })
    const volume = (id: number, tick = 0) => ({
      id,
      tick,
      type: "channel",
      subtype: "controller",
      controllerType: 7,
      value: 100,
    })
    const sortedIds = (events: { id: number }[]) =>
      sortForOutput(events as unknown as TrackEvent[]).map((e) => e.id)

    it("moves the notes to just after it", () => {
      expect(
        sortedIds([note(0), volume(1), note(2), programChange(3), volume(4)]),
      ).toEqual([1, 3, 0, 2, 4])
    })

    it("does not move the notes of earlier ticks", () => {
      expect(
        sortedIds([note(0), note(1, 480), note(2, 960), programChange(3, 960)]),
      ).toEqual([0, 1, 3, 2])
    })

    it("does not move the notes between two program changes", () => {
      expect(
        sortedIds([programChange(0), note(1), programChange(2), note(3)]),
      ).toEqual([0, 1, 2, 3])
    })

    it("does not move the notes past a reset", () => {
      const reset = { id: 1, tick: 0, type: "sysEx", data: [0x41] }
      expect(sortedIds([note(0), reset, note(2), programChange(3)])).toEqual([
        0, 1, 3, 2,
      ])
    })
  })
})
