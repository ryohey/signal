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

/**
 * Makes a note longer in the direction of the drag. The other end stays, and a
 * note never gets shorter.
 */
export const extended = (
  note: NoteLength,
  deltaTick: number,
  grid: Grid,
): NoteLength => {
  if (deltaTick >= 0) {
    const { duration } = withMovedEnd(note, deltaTick, grid)
    return { tick: note.tick, duration: Math.max(duration, note.duration) }
  }
  if (-deltaTick < grid.minDuration / 2) {
    return note
  }
  const tick = Math.min(
    Math.max(grid.quantizeRound(note.tick + deltaTick), 0),
    note.tick,
  )
  return { tick, duration: note.duration + note.tick - tick }
}

/**
 * How many keys a drag has moved, given the last result. A finger that drags
 * along a note is never quite level, so this takes more than half a key.
 */
export const getDraggedKeys = (previous: number, deltaKeys: number): number =>
  Math.abs(deltaKeys - previous) > 0.75 ? Math.round(deltaKeys) : previous
