import { describe, expect, it } from "vitest"
import { Beat } from "../beat/Beat"
import { Range } from "../geometry/Range"
import { Measure } from "./Measure"

const timebase = 480

// Positions are in quarter notes
const measuresOf = (...signatures: [number, number, number][]) =>
  Measure.fromTimeSignatures(
    signatures.map(([beat, numerator, denominator]) => ({
      tick: beat * timebase,
      numerator,
      denominator,
    })),
    timebase,
  )

const barLines = (measures: Measure[], endBeat: number) =>
  Beat.createInRange(measures, timebase, Range.create(0, endBeat * timebase))
    .filter((b) => b.beat === 0)
    .map((b) => [b.tick / timebase, b.measure + 1])

const nextMeasure = (measures: Measure[], beat: number) =>
  Measure.getNextMeasureTick(measures, beat * timebase, timebase) / timebase

const previousMeasure = (measures: Measure[], beat: number) =>
  Measure.getPreviousMeasureTick(measures, beat * timebase, timebase) / timebase

describe("Measure", () => {
  it("numbers whole measures", () => {
    const measures = measuresOf([0, 4, 4], [4, 3, 4], [7, 4, 4])
    expect(barLines(measures, 15)).toEqual([
      [0, 1],
      [4, 2],
      [7, 3],
      [11, 4],
    ])
    expect(nextMeasure(measures, 4)).toBe(7)
    expect(nextMeasure(measures, 7)).toBe(11)
  })

  it("counts a measure whose end is cut off by the next time signature", () => {
    const measures = measuresOf([0, 4, 4], [4, 5, 4], [8, 4, 4])
    expect(barLines(measures, 16)).toEqual([
      [0, 1],
      [4, 2],
      [8, 3],
      [12, 4],
    ])
  })

  it("counts the short measure left before the next time signature", () => {
    const measures = measuresOf([0, 4, 4], [4, 3, 4], [8, 4, 4])
    expect(barLines(measures, 16)).toEqual([
      [0, 1],
      [4, 2],
      [7, 3],
      [8, 4],
      [12, 5],
    ])
  })

  it("moves through measures that are cut short", () => {
    const measures = measuresOf([0, 4, 4], [4, 5, 4], [8, 4, 4])
    expect(nextMeasure(measures, 4)).toBe(8)
    expect(nextMeasure(measures, 7)).toBe(8)
    expect(nextMeasure(measures, 8)).toBe(12)
    expect(previousMeasure(measures, 8)).toBe(4)
  })

  it("finds the measures that are cut short", () => {
    const find = (measures: Measure[]) =>
      Measure.getIncompleteMeasures(measures, timebase).map((m) => [
        m.tick / timebase,
        m.endTick / timebase,
        m.fullDuration / timebase,
      ])
    expect(find(measuresOf([0, 4, 4], [4, 3, 4], [7, 4, 4]))).toEqual([])
    expect(find(measuresOf([0, 4, 4], [4, 5, 4], [8, 4, 4]))).toEqual([
      [4, 8, 5],
    ])
    expect(find(measuresOf([0, 4, 4], [4, 3, 4], [8, 4, 4]))).toEqual([
      [7, 8, 3],
    ])
    expect(find(measuresOf([6, 3, 4]))).toEqual([[4, 6, 4]])
  })
})
