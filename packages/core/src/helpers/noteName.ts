const NOTE_NAMES = [
  "C",
  "C#",
  "D",
  "D#",
  "E",
  "F",
  "F#",
  "G",
  "G#",
  "A",
  "A#",
  "B",
]

export function noteNameWithOctString(noteNumber: number): string {
  const oct = Math.floor(noteNumber / 12) - 1
  const key = noteNumber % 12
  return `${NOTE_NAMES[key]}${oct}`
}

// The reverse of noteNameWithOctString. Also accepts small letters and flats.
// The number can be outside of the range of MIDI. null if it is not a name.
export function noteNameToNumber(name: string): number | null {
  const match = /^([A-G])([#b]?)(-?\d+)$/i.exec(name)
  if (match === null) {
    return null
  }
  const [, letter, accidental, oct] = match
  const offset = accidental === "#" ? 1 : accidental === "" ? 0 : -1
  return (
    (parseInt(oct, 10) + 1) * 12 +
    NOTE_NAMES.indexOf(letter.toUpperCase()) +
    offset
  )
}
