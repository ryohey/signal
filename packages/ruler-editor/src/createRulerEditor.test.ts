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

  describe("moveTimeSignature", () => {
    // 4/4 in measure 1 and 3/4 in measure 3
    const setup = () => {
      const song = newSong()
      const editor = editorFor(song)
      const beat = song.timebase
      const first = editor.addTimeSignature(0, 4, 4)
      const second = editor.addTimeSignature(beat * 8, 3, 4)
      if (first === null || second === null) {
        throw new Error("not added")
      }
      return {
        editor,
        beat,
        first,
        second,
        move: (from: number, to: number) =>
          editor.moveTimeSignature(second.id, to * beat, from * beat),
        signatures: () => editor.getTimeSignatures().map((e) => e.tick / beat),
      }
    }

    it("snaps to the closest measure of the time signatures around it", () => {
      const { move, signatures } = setup()
      move(8, 13)
      expect(signatures()).toEqual([0, 12])
      move(8, 14.5)
      expect(signatures()).toEqual([0, 16])
      move(8, 5)
      expect(signatures()).toEqual([0, 4])
    })

    it("does not land on another time signature", () => {
      const { move, signatures } = setup()
      move(8, -3)
      expect(signatures()).toEqual([0, 4])
    })

    it("passes another time signature and follows its measures", () => {
      const { editor, beat, move, signatures } = setup()
      editor.addTimeSignature(beat * 14, 2, 4)
      move(8, 18.2)
      expect(signatures()).toEqual([0, 14, 18])
      expect(editor.getTimeSignatures()[1]).toMatchObject({ numerator: 2 })
    })

    it("does not move the one at the start", () => {
      const { editor, beat, first, signatures } = setup()
      editor.moveTimeSignature(first.id, beat * 4, 0)
      expect(signatures()).toEqual([0, 8])
    })

    it("can go back to the middle of a measure", () => {
      const { editor, beat, first, move, signatures } = setup()
      editor.updateTimeSignature(first.id, 5, 4)
      move(8, 8.1)
      expect(signatures()).toEqual([0, 8])
      move(8, 14)
      expect(signatures()).toEqual([0, 15])
      move(8, 8.1)
      expect(signatures()).toEqual([0, 8])
      expect(editor.getIncompleteMeasureAt(beat * 6)).toBeDefined()
    })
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

  describe("insertTime and deleteTime", () => {
    // 4/4 in measure 1 and 2, then 6/8
    const setup = () => {
      const song = newSong()
      const track = new Track()
      song.addTrack(track)
      const editor = editorFor(song)
      const beat = song.timebase
      editor.addTimeSignature(0, 4, 4)
      editor.addTimeSignature(beat * 8, 6, 8)
      track.addEvents(
        [0, 3, 8].map((b) => ({
          type: "channel" as const,
          subtype: "note" as const,
          tick: b * beat,
          duration: beat * 2,
          noteNumber: 60,
          velocity: 100,
        })),
      )
      const beatsOf = (events: readonly { tick: number }[]) =>
        events.map((e) => e.tick / beat)
      return {
        editor,
        song,
        beat,
        signatures: () => beatsOf(editor.getTimeSignatures()),
        notes: () => beatsOf(track.events),
      }
    }

    it("inserts measures and beats between the notes", () => {
      const { editor, beat, signatures, notes } = setup()
      editor.insertTime(beat * 2, 1, "measure")
      expect(signatures()).toEqual([0, 12])
      expect(notes()).toEqual([0, 7, 12])
      editor.insertTime(beat * 4, 3, "beat")
      expect(notes()).toEqual([0, 10, 15])
    })

    it("uses the time signature in effect before the tick", () => {
      const { editor, beat, signatures } = setup()
      editor.insertTime(beat * 8, 1, "measure")
      expect(signatures()).toEqual([0, 12])
    })

    it("counts in the beats of the time signature", () => {
      const { editor, song, beat } = setup()
      editor.addTimeSignature(beat * 11, 3, 4)
      song.loop = { begin: beat * 11, end: beat * 12 }
      editor.insertTime(beat * 9, 1, "beat")
      expect(song.loop.begin).toBe(beat * 11.5)
      editor.insertTime(beat * 9, 1, "measure")
      expect(song.loop.begin).toBe(beat * 14.5)
    })

    it("keeps the time signature at the start of the song", () => {
      const { editor, signatures, notes } = setup()
      editor.insertTime(0, 1, "measure")
      expect(signatures()).toEqual([0, 12])
      expect(notes()).toEqual([4, 7, 12])
    })

    it("inserts the length of a range at its start", () => {
      const { editor, beat, signatures, notes } = setup()
      editor.insertTimeRange([beat * 2, beat * 5])
      expect(signatures()).toEqual([0, 11])
      expect(notes()).toEqual([0, 6, 11])
    })

    it("deletes time signatures with the range and moves the loop", () => {
      const { editor, song, beat, signatures, notes } = setup()
      song.loop = { begin: beat * 8, end: beat * 11 }
      editor.deleteTime([beat * 3, beat * 9])
      expect(signatures()).toEqual([0])
      expect(notes()).toEqual([0])
      expect(song.loop).toEqual({ begin: beat * 3, end: beat * 5 })
    })
  })
})
