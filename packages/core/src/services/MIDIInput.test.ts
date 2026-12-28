import { describe, expect, it, vi } from "vitest"
import type { MIDIDeviceStore } from "../stores/MIDIDeviceStore"
import { MIDIInput } from "./MIDIInput"

const receive = (...data: number[]) => {
  const input = new MIDIInput({} as MIDIDeviceStore)
  const listener = vi.fn()
  input.on("midiMessage", listener)
  input.onMidiMessage({ data: new Uint8Array(data) })
  return listener.mock.calls.map(([e]) => e.message)
}

describe("MIDIInput", () => {
  it("passes on channel messages", () => {
    expect(receive(0x91, 60, 100)).toMatchObject([
      {
        type: "channel",
        subtype: "noteOn",
        channel: 1,
        noteNumber: 60,
        velocity: 100,
      },
    ])
  })

  it("passes on SysEx, which has no length outside of files", () => {
    // GM System On
    expect(receive(0xf0, 0x7e, 0x7f, 0x09, 0x01, 0xf7)).toMatchObject([
      { type: "sysEx", data: [0x7e, 0x7f, 0x09, 0x01, 0xf7] },
    ])
  })

  it.each([0xf1, 0xf4, 0xf5, 0xf7, 0xf8, 0xf9, 0xfd, 0xfe, 0xff])(
    "ignores the system message %i",
    (status) => {
      expect(receive(status)).toEqual([])
    },
  )

  it("ignores data without a status", () => {
    expect(receive()).toEqual([])
    expect(receive(0x01, 0xf7)).toEqual([])
  })
})
