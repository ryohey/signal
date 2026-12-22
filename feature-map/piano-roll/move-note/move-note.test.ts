import { createPianoRollEditor } from "@signal-app/pianoroll-editor"
import { describe, expect, it } from "vitest"
import { openSong } from "../../openSong"

const open = () => {
  const { song, tracks, readState } = openSong("one-track")
  const editor = createPianoRollEditor(song, tracks[0].id)
  const [first, second] = editor.getAllNoteIds()
  return { editor, first, second, readNotes: () => readState().tracks[1].notes }
}

describe("move a note", () => {
  it("changes tick and pitch, and keeps the length", () => {
    const { editor, first, readNotes } = open()

    editor.dragNote({ tick: 1440, noteNumber: 62 }, first, "center")

    expect(readNotes()).toStrictEqual([
      { tick: 1440, pitch: 62, duration: 480, velocity: 100 },
      { tick: 1920, pitch: 64, duration: 480, velocity: 100 },
    ])
  })

  it("limits a group to where its first note reaches the song start", () => {
    const { editor, first, second } = open()

    const area = editor.getDraggableArea(second, [first, second], "center")

    // the second note is 960 ticks behind the first one
    expect(area?.tickRange[0]).toBe(960)
  })

  it("moves the pitch of the given notes only", () => {
    const { editor, first, readNotes } = open()

    editor.transposeNotes([first], 12)

    expect(readNotes().map((n) => n.pitch)).toStrictEqual([72, 64])
  })
})
