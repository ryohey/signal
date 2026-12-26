import { Track } from "@signal-app/core"
import { describe, expect, it } from "vitest"
import { createPianoRollEditor } from "./createPianoRollEditor"

const setup = () => {
  const track = new Track()
  track.channel = 0
  const editor = createPianoRollEditor(track)
  const note = editor.addNote({
    tick: 13,
    duration: 10,
    noteNumber: 60,
    velocity: 100,
  })
  track.setNoteLyric(note.id, "la")
  const getLyric = (id: number) => {
    const { tick, text } = track.getNoteLyric(id) ?? {}
    return [tick, text]
  }
  return { track, editor, note, getLyric }
}

describe("lyrics of notes", () => {
  it("move with the note", () => {
    const { editor, note, getLyric } = setup()
    editor.quantizeNotes([note.id], () => 20)
    expect(getLyric(note.id)).toEqual([20, "la"])
  })

  it("are copied with the note", () => {
    const { editor, note, getLyric } = setup()

    const [clone] = editor.cloneNotes([note.id])
    const [duplicate] = editor.duplicateNotes([note.id], 100).addedNoteIds
    const data = editor.getNotesClipboardData([note.id])
    if (data === null) {
      throw new Error("nothing was copied")
    }
    const [pasted] = editor.addClipboardNotes(data, 200)
    // a copy has a lyric of its own
    editor.removeNote(note.id)

    expect([clone, duplicate, pasted.id].map(getLyric)).toEqual([
      [13, "la"],
      [113, "la"],
      [200, "la"],
    ])
  })
})
