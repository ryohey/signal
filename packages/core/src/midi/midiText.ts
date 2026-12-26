import type { AnyEvent } from "midifile-ts"

// Text in a MIDI file is plain bytes, and the file does not say in which
// encoding. midifile-ts turns each byte into one character and back, so the
// functions here convert between such byte strings and real text.

type MidiTextEvent = Extract<AnyEvent, { text: string }>

export const isTextEvent = (e: AnyEvent): e is MidiTextEvent => "text" in e

const utf8 = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true })
const shiftJis = new TextDecoder("shift_jis", { fatal: true })
const utf8Encoder = new TextEncoder()

const isAscii = (bytes: string) =>
  Array.from(bytes).every((c) => c.charCodeAt(0) < 0x80)

const toBytes = (bytes: string) =>
  Uint8Array.from(bytes, (c) => c.charCodeAt(0))

const decodeWith = (decoder: TextDecoder, bytes: string): string | null => {
  try {
    return decoder.decode(toBytes(bytes))
  } catch {
    return null
  }
}

// Full-width kana. Western text can pass as Shift_JIS kanji or half-width
// kana ("écran", "Ü"), but the bytes of these are control characters there.
const kana = /[\u3041-\u3096\u30a1-\u30fa]/

/**
 * Chooses how to decode the texts of one file. A text that is not valid UTF-8
 * is Shift_JIS if the file has kana in that encoding. Otherwise each byte
 * stays one character, which is right for Latin-1 and loses nothing for the
 * encodings that are not recognized.
 */
export const createTextDecoder = (
  texts: readonly string[],
): ((bytes: string) => string) => {
  const isShiftJis = texts.some(
    (bytes) =>
      !isAscii(bytes) &&
      decodeWith(utf8, bytes) === null &&
      kana.test(decodeWith(shiftJis, bytes) ?? ""),
  )
  return (bytes) => {
    if (isAscii(bytes)) {
      return bytes
    }
    return (
      decodeWith(utf8, bytes) ??
      (isShiftJis ? decodeWith(shiftJis, bytes) : null) ??
      bytes
    )
  }
}

/**
 * Encodes text as UTF-8. Text that reads back the same from one byte per
 * character keeps those bytes, so that saving a file does not change text in
 * Latin-1 or in an encoding that was not recognized.
 */
export const encodeText = (text: string): string => {
  const isByteString = Array.from(text).every((c) => c.charCodeAt(0) <= 0xff)
  if (isByteString && createTextDecoder([text])(text) === text) {
    return text
  }
  return Array.from(utf8Encoder.encode(text), (b) =>
    String.fromCharCode(b),
  ).join("")
}
