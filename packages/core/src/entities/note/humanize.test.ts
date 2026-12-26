import { describe, expect, it } from "vitest"
import { humanizeNotes } from "./humanize"

const note = (
  id: number,
  tick: number,
  props: { duration?: number; noteNumber?: number; velocity?: number } = {},
) => ({ id, tick, duration: 120, noteNumber: 60, velocity: 100, ...props })

const LOWEST = () => 0
const HIGHEST = () => 0.999999

// returns the given values in turn
const sequence = (...values: number[]) => {
  let i = 0
  return () => values[i++ % values.length]
}

const range = { tick: 10, velocity: 20, duration: 30 }

describe("humanizeNotes", () => {
  it("moves the start, velocity and length by up to the range", () => {
    expect(humanizeNotes([note(1, 480)], [1], range, LOWEST)).toStrictEqual([
      note(1, 470, { duration: 90, velocity: 80 }),
    ])
    expect(humanizeNotes([note(1, 480)], [1], range, HIGHEST)).toStrictEqual([
      note(1, 490, { duration: 150, velocity: 120 }),
    ])
  })

  it("changes nothing when the range is zero", () => {
    const notes = [note(1, 0), note(2, 120)]
    const zero = { tick: 0, velocity: 0, duration: 0 }

    expect(humanizeNotes(notes, [1, 2], zero)).toStrictEqual(notes)
  })

  it("returns the given notes only", () => {
    const notes = [note(1, 0), note(2, 480), note(3, 480, { noteNumber: 64 })]

    expect(humanizeNotes(notes, [2], range).map((n) => n.id)).toStrictEqual([2])
  })

  it("stays within the song and the limits of MIDI", () => {
    const notes = [note(1, 5, { duration: 10, velocity: 10 })]
    expect(humanizeNotes(notes, [1], range, LOWEST)).toStrictEqual([
      note(1, 0, { duration: 1, velocity: 1 }),
    ])

    const loud = [note(1, 480, { velocity: 120 })]
    expect(humanizeNotes(loud, [1], range, HIGHEST)[0].velocity).toBe(127)
  })

  it("does not let repeated notes run into each other", () => {
    const notes = [note(1, 0), note(2, 120)]
    // the first note gets late and long, the second one early
    const random = sequence(0.99, 0, 0.99, 0.5)

    const [first, second] = humanizeNotes(notes, [1, 2], range, random)

    expect([first.tick, second.tick]).toStrictEqual([10, 110])
    expect(first.duration).toBe(100)
  })

  it("does not run into notes of the same pitch that are not given", () => {
    const notes = [note(1, 0), note(2, 120), note(3, 240)]

    expect(humanizeNotes(notes, [2], range, LOWEST)[0].tick).toBe(120)
    const [late] = humanizeNotes(notes, [2], range, HIGHEST)
    expect(late.tick + late.duration).toBe(240)
  })

  it("keeps the order of repeated notes in a range wider than their distance", () => {
    const notes = Array.from({ length: 50 }, (_, i) =>
      note(i, i * 7, { duration: 7 }),
    )
    const ids = notes.map((n) => n.id)
    const wide = { tick: 100, velocity: 0, duration: 100 }

    for (let round = 0; round < 50; round++) {
      const result = humanizeNotes(notes, ids, wide)
      result.slice(1).forEach((n, i) => {
        expect(n.id).toBe(result[i].id + 1)
        expect(n.tick).toBeGreaterThanOrEqual(
          result[i].tick + result[i].duration,
        )
      })
    }
  })

  it("leaves notes that overlapped before as they are", () => {
    const notes = [note(1, 0, { duration: 480 }), note(2, 240)]

    const [first] = humanizeNotes(notes, [1], range, HIGHEST)

    expect(first.duration).toBe(510)
  })
})
