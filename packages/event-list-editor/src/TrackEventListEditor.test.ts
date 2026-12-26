import {
  controllerMidiEvent,
  programChangeMidiEvent,
  setTempoMidiEvent,
  Track,
} from "@signal-app/core"
import { describe, expect, it } from "vitest"
import { EventListClipboardDataSchema } from "./entities"
import { TrackEventListEditor } from "./TrackEventListEditor"

const newChannelTrack = () => {
  // Track.addEvents drops "channel"-type events (including controller
  // events) on the conductor track, and a fresh Track defaults to being
  // one (no channel assigned). Give it an explicit channel so tests can
  // add controller events.
  const track = new Track()
  track.channel = 0
  return track
}

const addControllerEvent = (track: Track, tick: number, value: number = 64) => {
  const [event] = track.addEvents([
    { ...controllerMidiEvent(0, 0, 11, value), tick },
  ])
  return event
}

const noteAttributes = { velocity: 90, duration: 240 }

describe("TrackEventListEditor", () => {
  it("lists every event when no selection is set", () => {
    const track = newChannelTrack()
    addControllerEvent(track, 10)
    addControllerEvent(track, 20)
    const editor = new TrackEventListEditor(track)

    expect(editor.items).toHaveLength(2)
  })

  it("updateSelectedIds narrows items to the given ids", () => {
    const track = newChannelTrack()
    const first = addControllerEvent(track, 10)
    addControllerEvent(track, 20)
    const editor = new TrackEventListEditor(track)

    editor.updateSelectedIds([first.id])

    expect(editor.items).toMatchObject([{ id: first.id }])
  })

  it("computes controller metadata for each item's subtype", () => {
    const track = new Track()
    track.addEvents([{ ...setTempoMidiEvent(0, 500000), tick: 0 }])
    const editor = new TrackEventListEditor(track)

    expect(editor.items).toMatchObject([{ controller: { name: "Tempo" } }])
  })

  it("removeEvents removes the event and notifies", () => {
    const track = newChannelTrack()
    const event = addControllerEvent(track, 10)
    const editor = new TrackEventListEditor(track)

    editor.removeEvents([event.id])

    expect(editor.items).toStrictEqual([])
  })

  it("updateEvent applies a partial patch to the underlying event", () => {
    const track = newChannelTrack()
    const event = addControllerEvent(track, 10)
    const editor = new TrackEventListEditor(track)

    editor.updateEvent(event.id, { tick: 40 })

    expect(editor.items).toMatchObject([{ id: event.id, tick: 40 }])
  })

  describe("insertEvent", () => {
    it("adds a note with the given attributes and returns its id", () => {
      const editor = new TrackEventListEditor(newChannelTrack())

      const id = editor.insertEvent("note", 480, noteAttributes)

      expect(editor.items).toMatchObject([
        {
          id,
          tick: 480,
          controller: {
            number: { value: "C4" },
            gate: { value: "240" },
            value: { value: "90" },
          },
        },
      ])
    })

    it("repeats the program in effect", () => {
      const track = newChannelTrack()
      track.addEvents([{ ...programChangeMidiEvent(0, 0, 48), tick: 0 }])
      const editor = new TrackEventListEditor(track)

      editor.insertEvent("programChange", 480, noteAttributes)

      expect(editor.items[1].controller.value?.value).toBe("48")
    })

    it("repeats the tempo in effect", () => {
      const track = new Track()
      track.addEvents([{ ...setTempoMidiEvent(0, 500000), tick: 0 }])
      const editor = new TrackEventListEditor(track)

      editor.insertEvent("setTempo", 480, noteAttributes)

      expect(editor.items[1].controller.value?.value).toBe("120.000")
    })

    it("adds nothing when the track cannot have the event", () => {
      const editor = new TrackEventListEditor(new Track())

      expect(editor.insertEvent("note", 0, noteAttributes)).toBeUndefined()
      expect(editor.items).toHaveLength(0)
    })
  })

  it("duplicateEvents copies the event to the same tick", () => {
    const track = newChannelTrack()
    const event = addControllerEvent(track, 10, 33)
    const editor = new TrackEventListEditor(track)

    const [id] = editor.duplicateEvents([event.id])

    expect(id).not.toBe(event.id)
    expect(track.getEventById(id)).toStrictEqual({ ...event, id })
  })

  it("duplicateEvents leaves out the track name", () => {
    const track = newChannelTrack()
    track.setName("piano")
    const editor = new TrackEventListEditor(track)

    expect(editor.duplicateEvents([editor.items[0].id])).toStrictEqual([])
    expect(editor.items).toHaveLength(1)
  })

  it("duplicateEvents copies the lyric of a note", () => {
    const track = newChannelTrack()
    const editor = new TrackEventListEditor(track)
    const id = editor.insertEvent("note", 0, noteAttributes) as number
    track.setNoteLyric(id, "la")

    const [copyId, ...others] = editor.duplicateEvents([id])

    expect(others).toStrictEqual([])
    expect(track.getNoteLyric(copyId)?.text).toBe("la")
    expect(track.getNoteLyric(copyId)?.id).not.toBe(track.getNoteLyric(id)?.id)
  })

  describe("clipboard", () => {
    // as it comes back from the clipboard
    const copy = (editor: TrackEventListEditor, ...ids: number[]) =>
      EventListClipboardDataSchema.parse(
        JSON.parse(JSON.stringify(editor.getClipboardData(ids))),
      )

    it("pastes a note with its lyric into another track", () => {
      const source = newChannelTrack()
      const sourceEditor = new TrackEventListEditor(source)
      const id = sourceEditor.insertEvent("note", 0, noteAttributes) as number
      source.setNoteLyric(id, "la")
      const track = newChannelTrack()
      const editor = new TrackEventListEditor(track)

      const [pasted] = editor.pasteEvents(copy(sourceEditor, id), 960)

      expect(track.getEventById(pasted)).toMatchObject({
        subtype: "note",
        tick: 960,
        ...noteAttributes,
      })
      expect(track.getNoteLyric(pasted)).toMatchObject({
        text: "la",
        tick: 960,
      })
    })

    it("keeps the distances between the events", () => {
      const track = newChannelTrack()
      const ids = [100, 150, 400].map((tick) => addControllerEvent(track, tick))
      const editor = new TrackEventListEditor(track)

      const pasted = editor.pasteEvents(
        copy(editor, ...ids.map((e) => e.id)),
        960,
      )

      expect(pasted.map((id) => track.getEventById(id)?.tick)).toStrictEqual([
        960, 1010, 1260,
      ])
    })

    it("does not paste between the conductor track and other tracks", () => {
      const conductor = new TrackEventListEditor(new Track())
      const other = new TrackEventListEditor(newChannelTrack())
      const tempo = conductor.insertEvent("setTempo", 0, noteAttributes)
      const note = other.insertEvent("note", 0, noteAttributes)

      const tempoData = copy(conductor, tempo as number)
      const noteData = copy(other, note as number)

      expect(other.pasteEvents(tempoData, 0)).toStrictEqual([])
      expect(conductor.pasteEvents(noteData, 0)).toStrictEqual([])
    })

    it("does not copy the track name", () => {
      const track = newChannelTrack()
      track.setName("piano")
      const editor = new TrackEventListEditor(track)

      expect(editor.getClipboardData([editor.items[0].id])).toBeNull()
    })
  })

  it("edits the pitch of a note by name or number", () => {
    const editor = new TrackEventListEditor(newChannelTrack())
    editor.insertEvent("note", 0, { velocity: 90, duration: 240 })
    const update = (text: string) =>
      editor.items[0].controller.number?.update(text)

    expect(update("c#5")).toStrictEqual({ noteNumber: 73 })
    expect(update("62")).toStrictEqual({ noteNumber: 62 })
    expect(update("200")).toStrictEqual({ noteNumber: 127 })
    expect(update("abc")).toBeNull()
  })

  it("dispose stops the editor from reacting to further track changes", () => {
    const track = newChannelTrack()
    const editor = new TrackEventListEditor(track)

    editor.dispose()
    addControllerEvent(track, 10)

    expect(editor.items).toStrictEqual([])
  })
})
