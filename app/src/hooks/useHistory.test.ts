import { emptySong, type NoteEvent, type Song } from "@signal-app/core"
import { act, renderHook } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { useHasRedo, useHasUndo, useHistory } from "./useHistory"

const { songStore } = vi.hoisted(() => ({
  songStore: {
    song: null as unknown as Song,
    serialize() {
      return this.song.serialize()
    },
  },
}))
vi.mock("../services/services", () => ({ songStore }))

const track = () => songStore.song.tracks[1]

const addNote = (tick: number) =>
  track().addEvent<NoteEvent>({
    type: "channel",
    subtype: "note",
    tick,
    duration: 120,
    noteNumber: 60,
    velocity: 100,
  })

const notes = () =>
  track()
    .events.filter((e) => "subtype" in e && e.subtype === "note")
    .map((e) => e.tick)

const setup = () => {
  const { result } = renderHook(() => ({
    ...useHistory(),
    hasUndo: useHasUndo(),
    hasRedo: useHasRedo(),
  }))
  const edit = (change: () => void) =>
    act(() => {
      result.current.pushHistory()
      change()
    })
  const undo = () => act(() => result.current.undo())
  const redo = () => act(() => result.current.redo())
  act(() => result.current.clear())
  return { result, edit, undo, redo }
}

describe("useHistory", () => {
  beforeEach(() => {
    songStore.song = emptySong()
    songStore.song.isSaved = true
  })

  it("takes back a change made after pushHistory", () => {
    const { result, edit, undo, redo } = setup()
    edit(() => addNote(480))
    expect(result.current.hasUndo).toBe(true)
    undo()
    expect(notes()).toEqual([])
    redo()
    expect(notes()).toEqual([480])
  })

  it("adds one step for many changes after one pushHistory", () => {
    const { result, edit, undo } = setup()
    edit(() => {
      addNote(480)
      addNote(960)
    })
    undo()
    expect(notes()).toEqual([])
    expect(result.current.hasUndo).toBe(false)
  })

  it("adds no step when nothing changes, and keeps what can be redone", () => {
    const { result, edit, undo, redo } = setup()
    edit(() => addNote(480))
    undo()
    edit(() => {})
    expect(result.current.hasUndo).toBe(false)
    expect(result.current.hasRedo).toBe(true)
    redo()
    expect(notes()).toEqual([480])
  })

  it("adds no step when the values written are already there", () => {
    const { result, edit } = setup()
    const { id } = addNote(480)
    edit(() => track().updateEvent(id, { tick: 480 }))
    expect(result.current.hasUndo).toBe(false)
  })

  it("counts the state before a saved change as unsaved", () => {
    const { edit, undo, redo } = setup()
    edit(() => addNote(480))
    songStore.song.isSaved = true
    undo()
    expect(songStore.song.isSaved).toBe(false)
    redo()
    expect(songStore.song.isSaved).toBe(true)
  })

  it("counts only the state saved last as saved", () => {
    const { edit, undo } = setup()
    edit(() => addNote(480))
    songStore.song.isSaved = true
    edit(() => addNote(960))
    undo()
    expect(songStore.song.isSaved).toBe(true)
    undo()
    expect(songStore.song.isSaved).toBe(false)
  })

  it("keeps where the song is saved", () => {
    const { edit, undo } = setup()
    edit(() => addNote(480))
    songStore.song.cloudSongId = "song"
    songStore.song.cloudSongDataId = "data"
    songStore.song.filepath = "/song.mid"
    undo()
    expect(songStore.song.cloudSongId).toBe("song")
    expect(songStore.song.cloudSongDataId).toBe("data")
    expect(songStore.song.filepath).toBe("/song.mid")
  })
})
