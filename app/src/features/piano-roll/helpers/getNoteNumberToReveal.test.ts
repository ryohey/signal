import { describe, expect, it } from "vitest"
import { getNoteNumberToReveal } from "./getNoteNumberToReveal"

const note = (tick: number, noteNumber: number) => ({
  tick,
  noteNumber,
  duration: 100,
})

describe("getNoteNumberToReveal", () => {
  it("stays when half of the notes are in view", () => {
    const notes = [note(0, 60), note(100, 30)]
    expect(getNoteNumberToReveal(notes, [0, 1000], [50, 70])).toBeNull()
  })

  it("scrolls when most of the notes are out of view", () => {
    const notes = [note(0, 60), note(100, 30), note(200, 32)]
    expect(getNoteNumberToReveal(notes, [0, 1000], [50, 70])).toBe(32)
  })

  it("stays when the track is empty", () => {
    expect(getNoteNumberToReveal([], [0, 1000], [50, 70])).toBeNull()
  })

  it("goes to the middle of the notes at the visible ticks", () => {
    const notes = [note(0, 40), note(100, 30), note(200, 36), note(5000, 60)]
    expect(getNoteNumberToReveal(notes, [0, 1000], [50, 70])).toBe(36)
  })

  it("goes to later notes when there are none at the visible ticks", () => {
    const notes = [note(0, 40), note(5000, 90)]
    expect(getNoteNumberToReveal(notes, [1000, 2000], [50, 70])).toBe(90)
  })

  it("goes to earlier notes at the end of the song", () => {
    expect(getNoteNumberToReveal([note(0, 40)], [1000, 2000], [50, 70])).toBe(
      40,
    )
  })
})
