import {
  type AnyEvent,
  type MidiFile,
  read,
  type StreamSource,
  serialize,
} from "midifile-ts"
import { createTextDecoder, encodeText, isTextEvent } from "./midiText"

export const readMidiFile = (data: StreamSource): MidiFile => {
  const midi = read(data)
  const decode = createTextDecoder(
    midi.tracks.flat().flatMap((e) => (isTextEvent(e) ? [e.text] : [])),
  )
  return {
    ...midi,
    tracks: midi.tracks.map((track) =>
      track.map((e) => (isTextEvent(e) ? { ...e, text: decode(e.text) } : e)),
    ),
  }
}

const variableLengthQuantity = (value: number): number[] => {
  const bytes = [value & 0x7f]
  for (let rest = value >> 7; rest > 0; rest >>= 7) {
    bytes.unshift(0x80 | (rest & 0x7f))
  }
  return bytes
}

// The content of the events whose length is not fixed
const getContent = (e: AnyEvent): number[] | null => {
  if (isTextEvent(e)) {
    return encodeText(e.text)
  }
  if ("data" in e && Array.isArray(e.data)) {
    return e.data
  }
  return null
}

// midifile-ts writes the length of the content as a single byte, which breaks
// the file from 128 bytes on. Let it write the event without the content, and
// put the length and the content in place of the 0 at the end.
const serializeEvent = (e: AnyEvent): number[] => {
  const content = getContent(e)
  if (content === null) {
    return serialize(e)
  }
  const empty = (
    isTextEvent(e) ? { ...e, text: "" } : { ...e, data: [] }
  ) as AnyEvent
  return serialize(empty)
    .slice(0, -1)
    .concat(variableLengthQuantity(content.length), content)
}

const uint = (value: number, size: number): number[] =>
  Array.from({ length: size }, (_, i) => (value >> (8 * (size - 1 - i))) & 0xff)

const chunk = (id: string, content: number[]): number[] =>
  Array.from(id, (c) => c.charCodeAt(0)).concat(
    uint(content.length, 4),
    content,
  )

export const writeMidiFile = (
  tracks: readonly AnyEvent[][],
  ticksPerBeat: number,
): Uint8Array<ArrayBuffer> => {
  const formatType = 1
  const header = [formatType, tracks.length, ticksPerBeat].flatMap((v) =>
    uint(v, 2),
  )
  return new Uint8Array(
    [
      chunk("MThd", header),
      ...tracks.map((track) => chunk("MTrk", track.flatMap(serializeEvent))),
    ].flat(),
  )
}
