import { describe, expect, it } from "vitest"
import { PianoNotesClipboardDataSchema } from "./clipboardTypes"

const note = { tick: 0, duration: 5, noteNumber: 70, velocity: 90 }
const parse = (...notes: object[]) =>
  PianoNotesClipboardDataSchema.safeParse({ type: "piano_notes", notes })

describe("PianoNotesClipboardDataSchema", () => {
  it("keeps all properties of the notes", () => {
    const full = { ...note, id: 1, type: "channel", lyric: "la" }
    expect(parse(full).data?.notes).toEqual([full])
  })

  it("refuses notes that cannot be placed", () => {
    expect(parse({ ...note, tick: undefined }).success).toBe(false)
    expect(parse(note, { ...note, tick: null }).success).toBe(false)
  })
})
