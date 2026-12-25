import { describe, expect, it } from "vitest"
import { createTrackNoteMapper } from "../testUtils"
import { getNoteIdsInSelection, getNoteIdsOfPitch } from "./queries"

describe("queries", () => {
  it("getNoteIdsInSelection should select notes by tick and note ranges", () => {
    const editor = createTrackNoteMapper()

    const first = editor.addNote({
      tick: 10,
      duration: 20,
      noteNumber: 60,
      velocity: 100,
    })

    editor.addNote({
      tick: 35,
      duration: 10,
      noteNumber: 60,
      velocity: 100,
    })

    editor.addNote({
      tick: 15,
      duration: 10,
      noteNumber: 65,
      velocity: 100,
    })

    const noteIds = getNoteIdsInSelection({
      fromTick: 0,
      toTick: 30,
      fromNoteNumber: 61,
      toNoteNumber: 59,
    })(editor)

    expect(noteIds).toStrictEqual([first.id])
  })

  it("getNoteIdsOfPitch returns every note of the pitch", () => {
    const editor = createTrackNoteMapper()
    const [first, , third] = [60, 72, 60].map((noteNumber, i) =>
      editor.addNote({ tick: i * 10, duration: 10, noteNumber, velocity: 100 }),
    )

    expect(getNoteIdsOfPitch(60)(editor)).toStrictEqual([first.id, third.id])
    expect(getNoteIdsOfPitch(61)(editor)).toStrictEqual([])
  })
})
