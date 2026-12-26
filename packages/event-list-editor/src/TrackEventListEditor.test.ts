import {
  controllerMidiEvent,
  programChangeMidiEvent,
  setTempoMidiEvent,
  Track,
} from "@signal-app/core"
import { describe, expect, it } from "vitest"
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

  it("removeEvent removes the event and notifies", () => {
    const track = newChannelTrack()
    const event = addControllerEvent(track, 10)
    const editor = new TrackEventListEditor(track)

    editor.removeEvent(event.id)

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
    const noteAttributes = { velocity: 90, duration: 240 }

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

  it("duplicateEvent copies the event to the same tick", () => {
    const track = newChannelTrack()
    const event = addControllerEvent(track, 10, 33)
    const editor = new TrackEventListEditor(track)

    const id = editor.duplicateEvent(event.id)

    expect(id).not.toBe(event.id)
    expect(track.getEventById(id as number)).toStrictEqual({ ...event, id })
  })

  it("duplicateEvent leaves out the track name", () => {
    const track = newChannelTrack()
    track.setName("piano")
    const editor = new TrackEventListEditor(track)

    expect(editor.duplicateEvent(editor.items[0].id)).toBeUndefined()
    expect(editor.items).toHaveLength(1)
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
