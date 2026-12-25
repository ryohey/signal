import { describe, expect, it } from "vitest"
import { controllerMidiEvent } from "../../midi/MidiEvent"
import { getRetainedControllers } from "./retainedControllers"

type Pair = [controllerType: number, value: number]

const retained = (pairs: Pair[]) =>
  getRetainedControllers(
    pairs.map(([type, value], i) => ({
      ...controllerMidiEvent(0, 0, type, value),
      id: i,
      tick: i,
    })),
  ).map((e): Pair => [e.controllerType, e.value])

describe("getRetainedControllers", () => {
  it("keeps the last event of every controller in the order they were sent", () => {
    expect(
      retained([
        [7, 10],
        [10, 64],
        [7, 90],
      ]),
    ).toEqual([
      [10, 64],
      [7, 90],
    ])
  })

  it("keeps the data of every parameter", () => {
    expect(
      retained([
        [101, 0],
        [100, 2],
        [6, 64],
        [101, 0],
        [100, 0],
        [6, 2],
        [6, 12],
        [38, 5],
      ]),
    ).toEqual([
      [101, 0],
      [100, 2],
      [6, 64],
      [101, 0],
      [100, 0],
      [6, 12],
      [38, 5],
      [101, 0],
      [100, 0],
    ])
  })

  it("keeps the pitch bend range after the parameter was deselected", () => {
    expect(
      retained([
        [101, 0],
        [100, 0],
        [6, 12],
        [101, 127],
        [100, 127],
      ]),
    ).toEqual([
      [101, 0],
      [100, 0],
      [6, 12],
      [101, 127],
      [100, 127],
    ])
  })

  it("does not mix up registered and non-registered parameters", () => {
    expect(
      retained([
        [101, 0],
        [100, 0],
        [6, 12],
        [99, 1],
        [98, 8],
        [6, 70],
      ]),
    ).toEqual([
      [101, 0],
      [100, 0],
      [6, 12],
      [99, 1],
      [98, 8],
      [6, 70],
      [99, 1],
      [98, 8],
    ])
  })

  it("keeps the steps since the last data entry", () => {
    expect(
      retained([
        [101, 0],
        [100, 0],
        [96, 0],
        [6, 2],
        [96, 0],
        [96, 0],
      ]),
    ).toEqual([
      [101, 0],
      [100, 0],
      [6, 2],
      [96, 0],
      [96, 0],
      [101, 0],
      [100, 0],
    ])
  })

  it("drops data that no parameter was selected for", () => {
    expect(retained([[6, 2]])).toEqual([])
  })
})
