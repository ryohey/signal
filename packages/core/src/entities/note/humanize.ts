import { clamp, groupBy, sortBy } from "lodash-es"
import type { NoteEvent } from "../event"

// How far each value may move in either direction
export interface HumanizeRange {
  readonly tick: number
  readonly velocity: number
  readonly duration: number
}

type HumanizableNote = Pick<
  NoteEvent,
  "id" | "tick" | "duration" | "noteNumber" | "velocity"
>

const endOf = (note: HumanizableNote) => note.tick + note.duration

// Moves the start, velocity and length of the given notes by random amounts
// within the range, and returns the changed notes.
//
// `allNotes` are all notes of the track. A note that starts while the same
// pitch still sounds would be cut off by the end of the earlier one, so notes
// of the same pitch keep their order and do not begin to overlap.
export const humanizeNotes = <T extends HumanizableNote>(
  allNotes: readonly T[],
  noteIds: readonly number[],
  range: HumanizeRange,
  random: () => number = Math.random,
): T[] => {
  const ids = new Set(noteIds)

  // an integer between -amount and amount
  const randomOffset = (amount: number) =>
    Math.floor(random() * (amount * 2 + 1)) - amount

  const humanizePitch = (notesOfPitch: readonly T[]): T[] => {
    const notes = sortBy(notesOfPitch, (note) => note.tick)

    const ticks = notes.map((note, i) => {
      if (!ids.has(note.id)) {
        return note.tick
      }
      const prev = notes[i - 1]
      const next = notes[i + 1]
      // Two neighbors can move by less than half of their distance each, so
      // they never meet. Notes that already start together are left to chance.
      const reach = (distance: number) =>
        distance > 0 ? Math.floor((distance - 1) / 2) : range.tick
      const earliest = Math.max(
        0,
        prev === undefined ? 0 : note.tick - reach(note.tick - prev.tick),
        prev !== undefined && !ids.has(prev.id) && endOf(prev) <= note.tick
          ? endOf(prev)
          : 0,
      )
      const latest =
        next === undefined
          ? Number.POSITIVE_INFINITY
          : note.tick + reach(next.tick - note.tick)
      return clamp(note.tick + randomOffset(range.tick), earliest, latest)
    })

    return notes.flatMap((note, i) => {
      if (!ids.has(note.id)) {
        return []
      }
      const next = notes[i + 1]
      const longest =
        next !== undefined && next.tick > note.tick && endOf(note) <= next.tick
          ? ticks[i + 1] - ticks[i]
          : Number.POSITIVE_INFINITY
      return [
        {
          ...note,
          tick: ticks[i],
          duration: clamp(
            note.duration + randomOffset(range.duration),
            1,
            longest,
          ),
          velocity: clamp(note.velocity + randomOffset(range.velocity), 1, 127),
        },
      ]
    })
  }

  return Object.values(groupBy(allNotes, (note) => note.noteNumber)).flatMap(
    humanizePitch,
  )
}
