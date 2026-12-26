import { Song, Track } from "@signal-app/core"
import { describe, expect, it, vi } from "vitest"
import { createRulerEditor } from "./createRulerEditor"

const newSong = () => {
  const song = new Song()
  // A song's first track is the conductor track.
  song.addTrack(new Track())
  return song
}

const editorFor = (song: Song) => {
  const { conductorTrack } = song
  if (conductorTrack === undefined) {
    throw new Error("no conductor track")
  }
  return createRulerEditor(song, conductorTrack)
}

describe("createRulerEditor", () => {
  it("addTimeSignature snaps to the start of the measure", () => {
    const song = newSong()
    const editor = editorFor(song)
    const measureTicks = song.timebase * 4

    const added = editor.addTimeSignature(measureTicks + 10, 3, 4)

    expect(added).toMatchObject({
      tick: measureTicks,
      numerator: 3,
      denominator: 4,
    })
    expect(editor.getTimeSignatures()).toMatchObject([
      { tick: measureTicks, numerator: 3, denominator: 4 },
    ])
  })

  it("getTimeSignatures returns the same array until a change", () => {
    const editor = editorFor(newSong())
    const before = editor.getTimeSignatures()

    expect(editor.getTimeSignatures()).toBe(before)

    editor.addTimeSignature(0, 3, 4)
    expect(editor.getTimeSignatures()).not.toBe(before)
  })

  it("addTimeSignature skips a measure that already has one", () => {
    const editor = editorFor(newSong())

    editor.addTimeSignature(0, 3, 4)

    expect(editor.addTimeSignature(0, 6, 8)).toBeNull()
    expect(editor.getTimeSignatures()).toHaveLength(1)
  })

  it("updateTimeSignature and removeTimeSignatures edit existing ones", () => {
    const editor = editorFor(newSong())
    const added = editor.addTimeSignature(0, 3, 4)
    if (added === null) {
      throw new Error("not added")
    }

    editor.updateTimeSignature(added.id, 6, 8)
    expect(editor.getTimeSignatures()).toMatchObject([
      { id: added.id, numerator: 6, denominator: 8 },
    ])

    editor.removeTimeSignatures([added.id])
    expect(editor.getTimeSignatures()).toStrictEqual([])
  })

  it("observeTimeSignatures notifies on changes until unsubscribed", () => {
    const song = newSong()
    const editor = editorFor(song)
    const listener = vi.fn()
    const unsubscribe = editor.observeTimeSignatures(listener)

    editor.addTimeSignature(0, 3, 4)
    expect(listener).toHaveBeenCalled()

    unsubscribe()
    listener.mockClear()
    editor.addTimeSignature(song.timebase * 4 * 4, 5, 4)
    expect(listener).not.toHaveBeenCalled()
  })

  describe("with a measure cut short", () => {
    // 4/4 in measure 1, 3/4 in measure 2, and 4/4 a beat after measure 2
    const setup = () => {
      const song = newSong()
      const track = new Track()
      song.addTrack(track)
      const editor = editorFor(song)
      const beat = song.timebase
      editor.addTimeSignature(0, 4, 4)
      editor.addTimeSignature(beat * 8, 4, 4)
      editor.addTimeSignature(beat * 4, 3, 4)
      track.addEvents(
        [4, 7, 8].map((b) => ({
          type: "channel" as const,
          subtype: "note" as const,
          tick: b * beat,
          duration: beat,
          noteNumber: 60,
          velocity: 100,
        })),
      )
      const beatsOf = (events: readonly { tick: number }[]) =>
        events.map((e) => e.tick / beat)
      return {
        editor,
        beat,
        signatures: () => beatsOf(editor.getTimeSignatures()),
        notes: () => beatsOf(track.events),
      }
    }

    it("finds it", () => {
      const { editor, beat } = setup()
      expect(editor.getIncompleteMeasureAt(beat * 7)).toEqual({
        tick: beat * 7,
        endTick: beat * 8,
        fullDuration: beat * 3,
      })
      expect(editor.getIncompleteMeasureAt(beat * 6)).toBeUndefined()
      expect(editor.getIncompleteMeasureAt(beat * 8)).toBeUndefined()
    })

    it("completes it in every track", () => {
      const { editor, beat, signatures, notes } = setup()
      editor.completeMeasureAt(beat * 7)
      expect(signatures()).toEqual([0, 4, 10])
      expect(notes()).toEqual([4, 7, 10])
      expect(editor.getIncompleteMeasureAt(beat * 7)).toBeUndefined()
    })

    it("deletes it from every track", () => {
      const { editor, beat, signatures, notes } = setup()
      editor.deleteIncompleteMeasureAt(beat * 7)
      expect(signatures()).toEqual([0, 4, 7])
      expect(notes()).toEqual([4, 7])
    })
  })
})
