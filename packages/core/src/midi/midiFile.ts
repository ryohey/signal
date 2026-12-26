import {
  type AnyEvent,
  type MidiFile,
  read,
  type StreamSource,
  write,
} from "midifile-ts"
import { createTextDecoder, encodeText, isTextEvent } from "./midiText"

const mapText = (tracks: readonly AnyEvent[][], fn: (text: string) => string) =>
  tracks.map((track) =>
    track.map((e) => (isTextEvent(e) ? { ...e, text: fn(e.text) } : e)),
  )

export const readMidiFile = (data: StreamSource): MidiFile => {
  const midi = read(data)
  const decode = createTextDecoder(
    midi.tracks.flat().flatMap((e) => (isTextEvent(e) ? [e.text] : [])),
  )
  return { ...midi, tracks: mapText(midi.tracks, decode) }
}

export const writeMidiFile = (
  tracks: readonly AnyEvent[][],
  ticksPerBeat: number,
) => write(mapText(tracks, encodeText), ticksPerBeat)
