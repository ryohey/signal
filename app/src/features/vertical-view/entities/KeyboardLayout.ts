import { MaxNoteNumber } from "@signal-app/core"

export interface PianoKey {
  readonly noteNumber: number
  readonly isBlack: boolean
  readonly x: number
  readonly width: number
}

export interface NoteNumberRange {
  readonly lowest: number
  readonly highest: number
}

// The 88 keys of a piano, from A0 to C8
const PIANO_RANGE: NoteNumberRange = { lowest: 21, highest: 108 }

const BLACK_KEY_WIDTH = 0.6

// How far the center of a black key is from the gap between its white keys, in
// widths of a white key. C# and D# are apart from each other, like F# and A#.
const BLACK_KEY_OFFSETS: Record<number, number> = {
  1: -0.1,
  3: 0.1,
  6: -0.13,
  8: 0,
  10: 0.13,
}

export const isBlackKey = (noteNumber: number) =>
  BLACK_KEY_OFFSETS[noteNumber % 12] !== undefined

/**
 * The keys of a piano, or more if the notes need them. Both ends are white
 * keys.
 */
export const getKeyRange = (noteNumbers: Iterable<number>): NoteNumberRange => {
  let { lowest, highest } = PIANO_RANGE
  for (const noteNumber of noteNumbers) {
    lowest = Math.min(lowest, noteNumber)
    highest = Math.max(highest, noteNumber)
  }
  // The lowest and highest notes of MIDI are white keys, so this stays in range
  return {
    lowest: isBlackKey(lowest) ? lowest - 1 : lowest,
    highest: Math.min(
      MaxNoteNumber,
      isBlackKey(highest) ? highest + 1 : highest,
    ),
  }
}

/**
 * Places the keys side by side so that they fill the width. White keys all have
 * the same width, and black keys lie between them.
 */
export const createKeyboardLayout = (
  { lowest, highest }: NoteNumberRange,
  width: number,
): readonly PianoKey[] => {
  const noteNumbers = Array.from(
    { length: highest - lowest + 1 },
    (_, i) => lowest + i,
  )
  const whiteKeyCount = noteNumbers.filter((n) => !isBlackKey(n)).length
  const whiteKeyWidth = width / whiteKeyCount

  let whiteKeyIndex = 0
  return noteNumbers.map((noteNumber) => {
    const offset = BLACK_KEY_OFFSETS[noteNumber % 12]
    if (offset === undefined) {
      return {
        noteNumber,
        isBlack: false,
        x: whiteKeyWidth * whiteKeyIndex++,
        width: whiteKeyWidth,
      }
    }
    return {
      noteNumber,
      isBlack: true,
      x: whiteKeyWidth * (whiteKeyIndex + offset - BLACK_KEY_WIDTH / 2),
      width: whiteKeyWidth * BLACK_KEY_WIDTH,
    }
  })
}
