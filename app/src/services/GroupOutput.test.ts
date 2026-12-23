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
  return { output, send, sent }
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

    send(noteOnMidiEvent(0, 1, 40, 100), bass)
    output.trackMute = silence(TrackMute.empty)
    send(noteOffMidiEvent(0, 1, 40, 0), bass)
    // these belong to notes that were never sent
    send(noteOffMidiEvent(0, 1, 40, 0), bass)
    send(noteOffMidiEvent(0, 1, 41, 0), bass)

    expect(sent()).toEqual([
      ["noteOn", bass],
      ["noteOff", bass],
    ])
  })
})
