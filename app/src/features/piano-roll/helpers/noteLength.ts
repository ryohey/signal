interface NoteLength {
  readonly tick: number
  readonly duration: number
}

interface Grid {
  readonly quantizeRound: (tick: number) => number
  readonly minDuration: number
}

/** Moves the right end, to make a note longer or shorter. */
export const withMovedEnd = (
  note: NoteLength,
  deltaTick: number,
  { quantizeRound, minDuration }: Grid,
): NoteLength => {
  // An end off the grid stays there until it moves to another line
  if (Math.abs(deltaTick) < minDuration / 2) {
    return note
  }
  const end = quantizeRound(note.tick + note.duration + deltaTick)
  return {
    tick: note.tick,
    duration: Math.max(end - note.tick, Math.min(minDuration, note.duration)),
  }
}

/** Moves the whole note. */
export const withMovedStart = (
  note: NoteLength,
  deltaTick: number,
  { quantizeRound, minDuration }: Grid,
): NoteLength => {
  // A note off the grid stays there while only its pitch changes
  if (Math.abs(deltaTick) < minDuration / 2) {
    return note
  }
  return {
    tick: Math.max(quantizeRound(note.tick + deltaTick), 0),
    duration: note.duration,
  }
}

/**
 * How many keys a drag has moved, given the last result. A finger that drags
 * along a note is never quite level, so this takes more than half a key.
 */
export const getDraggedKeys = (previous: number, deltaKeys: number): number =>
  Math.abs(deltaKeys - previous) > 0.75 ? Math.round(deltaKeys) : previous
