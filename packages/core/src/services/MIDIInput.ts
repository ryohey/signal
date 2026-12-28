import { type AnyEvent, deserializeSingleEvent, Stream } from "midifile-ts"
import type { MIDIDeviceStore } from "../stores/MIDIDeviceStore"

export interface MIDIInputEvent {
  message: AnyEvent
}

interface MIDIMessageEvent {
  data: Uint8Array
}

// Returns null for the system messages that have no meaning for the app, such as
// clock and active sensing, and for undefined ones
const parseMessage = (data: Uint8Array): AnyEvent | null => {
  const status = data[0]
  if (status >= 0x80 && status < 0xf0) {
    return deserializeSingleEvent(new Stream(data))
  }
  if (status === 0xf0) {
    // Unlike in a file, no length follows the status byte
    return { deltaTime: 0, type: "sysEx", data: Array.from(data.subarray(1)) }
  }
  return null
}

export class MIDIInput {
  private listeners: ((e: MIDIInputEvent) => void)[] = []

  constructor(private readonly midiDeviceStore: MIDIDeviceStore) {}

  connect(midiAccess: MIDIAccess) {
    for (const input of midiAccess.inputs.values()) {
      input.onmidimessage = (event) => {
        if (this.midiDeviceStore.enabledInputs[input.id]) {
          const data = event.data
          if (data !== null) {
            this.onMidiMessage?.({ data })
          }
        }
      }
    }
  }

  readonly onMidiMessage = (e: MIDIMessageEvent) => {
    const message = parseMessage(e.data)
    if (message === null) {
      return
    }
    const event = { data: e.data, message }
    this.listeners.forEach((callback) => callback(event))
  }

  on(event: "midiMessage", callback: (e: MIDIInputEvent) => void) {
    this.listeners.push(callback)
    return () => {
      this.off(event, callback)
    }
  }

  off(_event: "midiMessage", callback: (e: MIDIInputEvent) => void) {
    this.listeners = this.listeners.filter((cb) => cb !== callback)
  }
}
