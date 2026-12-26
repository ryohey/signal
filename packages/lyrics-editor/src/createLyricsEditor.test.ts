import { type LyricsTrackEvent, type NoteEvent, Track } from "@signal-app/core"
import { describe, expect, it, vi } from "vitest"
import { createLyricsEditor } from "./createLyricsEditor"

const setup = () => {
  const track = new Track()
  track.channel = 0
  const addNote = (tick: number, noteNumber = 60) =>
    track.addEvent<NoteEvent>({
      type: "channel",
      subtype: "note",
      tick,
      duration: 120,
      noteNumber,
      velocity: 100,
    })
  const addLyric = (tick: number, text: string) =>
    track.addEvent<LyricsTrackEvent>({
      type: "meta",
      subtype: "lyrics",
      tick,
      text,
    })
  return { track, editor: createLyricsEditor(track), addNote, addLyric }
}

describe("createLyricsEditor", () => {
  it("lists one item per tick with the tick of the next one", () => {
    const { editor, addNote, addLyric } = setup()
    const a = addNote(0)
    addNote(480, 60)
    const top = addNote(480, 67)
    const lyric = addLyric(960, "oh")
    editor.setText(editor.getItems()[0], "la")

    expect(editor.getItems()).toMatchObject([
      { tick: 0, nextTick: 480, text: "la", noteId: a.id },
      { tick: 480, nextTick: 960, text: "", noteId: top.id },
      { tick: 960, text: "oh", noteId: undefined, lyricId: lyric.id },
    ])
    expect(editor.getItems()[2].nextTick).toBeUndefined()
  })

  it("setText keeps the key of a note's item", () => {
    const { editor, addNote } = setup()
    addNote(0)
    const [empty] = editor.getItems()
    editor.setText(empty, "la")
    const [filled] = editor.getItems()
    expect(filled).toMatchObject({ key: empty.key, text: "la" })
    editor.setText(filled, "")
    expect(editor.getItems()).toEqual([empty])
  })

  it("setText gives a lyric without a note to the single note there", () => {
    const { track, editor, addNote, addLyric } = setup()
    const note = addNote(0)
    addLyric(0, "la")

    editor.setText(editor.getItems()[0], "li")

    expect(track.getNoteLyric(note.id)?.text).toBe("li")
  })

  it("lists every lyric of a chord", () => {
    const { track, editor, addNote, addLyric } = setup()
    const a = addNote(0, 60)
    const b = addNote(0, 64)
    track.setNoteLyric(a.id, "a")
    track.setNoteLyric(b.id, "b")
    addLyric(0, "c")

    const items = editor.getItems()
    expect(items.map((e) => e.text)).toEqual(["a", "b", "c"])
    expect(new Set(items.map((e) => e.key)).size).toBe(3)
  })

  it("observeItems notifies once for each change", () => {
    const { editor, addNote } = setup()
    addNote(0)
    const listener = vi.fn()
    editor.observeItems(listener)
    editor.setText(editor.getItems()[0], "la")
    expect(listener).toHaveBeenCalledTimes(1)
  })
})
