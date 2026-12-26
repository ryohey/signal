export interface PreviewNote {
  noteNumber: number
  /** In seconds */
  start: number
  end: number
}

const BASS_DRUM = 36
const SNARE = 38
const HI_HAT = 42

const DRUM_STEP = 0.2
const DRUM_PATTERN = [
  [BASS_DRUM, HI_HAT],
  [HI_HAT],
  [SNARE, HI_HAT],
  [HI_HAT],
  [BASS_DRUM, HI_HAT],
  [BASS_DRUM, HI_HAT],
  [SNARE, HI_HAT],
  [HI_HAT],
]

const ARPEGGIO = [0, 4, 7, 12]
const ARPEGGIO_STEP = 0.25
const ARPEGGIO_END = 2

const MAX_SINGLE_NOTES = 8

const drumPhrase = (): PreviewNote[] =>
  DRUM_PATTERN.flatMap((noteNumbers, i) =>
    noteNumbers.map((noteNumber) => ({
      noteNumber,
      start: i * DRUM_STEP,
      end: (i + 0.9) * DRUM_STEP,
    })),
  )

const arpeggio = (root: number): PreviewNote[] =>
  ARPEGGIO.map((interval, i) => ({
    noteNumber: root + interval,
    start: i * ARPEGGIO_STEP,
    end: ARPEGGIO_END,
  }))

// Some of the sounds one by one, from low to high
const singleNotes = (noteNumbers: readonly number[]): PreviewNote[] => {
  const count = Math.min(noteNumbers.length, MAX_SINGLE_NOTES)
  return Array.from({ length: count }, (_, i) => ({
    noteNumber: noteNumbers[Math.floor((i * noteNumbers.length) / count)] ?? 0,
    start: i * ARPEGGIO_STEP,
    end: (i + 1) * ARPEGGIO_STEP,
  }))
}

/**
 * A few notes to get an impression of an instrument, which only has a sound for
 * the given note numbers (in ascending order).
 */
export const createPreviewPhrase = (
  noteNumbers: readonly number[],
  isDrum: boolean,
): PreviewNote[] => {
  const isPlayable = ({ noteNumber }: PreviewNote) =>
    noteNumbers.includes(noteNumber)

  if (isDrum) {
    const phrase = drumPhrase().filter(isPlayable)
    const sounds = new Set(phrase.map((n) => n.noteNumber))
    return sounds.size > 1 ? phrase : singleNotes(noteNumbers)
  }
  // The middle octave, or the nearest one that the instrument has
  const phrase = [60, 48, 72, 36, 84, 24]
    .map(arpeggio)
    .find((phrase) => phrase.every(isPlayable))
  return phrase ?? singleNotes(noteNumbers)
}
