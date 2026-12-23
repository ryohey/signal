import {
  noteOffMidiEvent,
  noteOnMidiEvent,
  type TrackId,
} from "@signal-app/core"
import type { SynthOutput } from "@signal-app/player"
import { describe, expect, it, vi } from "vitest"
import { TrackMute } from "../trackMute/TrackMute"
import { GroupOutput } from "./GroupOutput"

const piano = 1 as TrackId
const bass = 2 as TrackId

const setup = () => {
  const sendEvent = vi.fn<SynthOutput["sendEvent"]>()
  const output = new GroupOutput({ activate: () => {}, sendEvent: () => {} })
  output.outputs = [
    { synth: { activate: () => {}, sendEvent }, isEnabled: true },
  ]
  const send = (event: Parameters<SynthOutput["sendEvent"]>[0], id: TrackId) =>
    output.sendEvent(event, 0, 0, id)
  const sent = () =>
    sendEvent.mock.calls.map(([event, , , trackId]) => [
      "subtype" in event ? event.subtype : event.type,
      trackId,
    ])
  return { output, sendEvent, send, sent }
}

describe("GroupOutput", () => {
  it("does not send notes of a silenced track", () => {
    const { output, send, sent } = setup()
    output.trackMute = TrackMute.solo(piano)(TrackMute.empty)

    send(noteOnMidiEvent(0, 1, 40, 100), bass)
    send(noteOffMidiEvent(0, 1, 40, 0), bass)
    send(noteOnMidiEvent(0, 0, 60, 100), piano)

    expect(sent()).toEqual([["noteOn", piano]])
  })

  it.each([
    ["solo on another track", TrackMute.solo(piano)],
    ["mute", TrackMute.mute(bass)],
  ])("ends notes that sound when the track is silenced by %s", (_, silence) => {
    const { output, send, sent } = setup()

    send(noteOnMidiEvent(0, 0, 60, 100), piano)
    send(noteOnMidiEvent(0, 1, 40, 100), bass)
    output.trackMute = silence(TrackMute.empty)
    // the note has ended already
    send(noteOffMidiEvent(0, 1, 40, 0), bass)

    expect(sent()).toEqual([
      ["noteOn", piano],
      ["noteOn", bass],
      ["noteOff", bass],
    ])
  })

  it("ends a note that was sent ahead of time once it has started", () => {
    vi.useFakeTimers({ now: 1000, toFake: ["performance"] })
    const { output, sendEvent, sent } = setup()
    const now = performance.now()

    output.sendEvent(noteOnMidiEvent(0, 1, 40, 100), 0.08, now, bass)
    output.trackMute = TrackMute.solo(piano)(TrackMute.empty)
    vi.useRealTimers()

    // the last one releases the sustain pedal
    expect(sent().map(([subtype]) => subtype)).toEqual([
      "noteOn",
      "noteOff",
      "controller",
    ])
    expect(sendEvent.mock.calls[1][1]).toBeCloseTo(0.08)
    expect(sendEvent.mock.calls[2][1]).toBeCloseTo(0.08)
  })
})
