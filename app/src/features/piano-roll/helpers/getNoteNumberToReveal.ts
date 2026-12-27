import type { Range } from "@signal-app/core"
import type { NoteEvent } from "@signal-app/pianoroll-editor"

type Note = Pick<NoteEvent, "tick" | "duration" | "noteNumber">

/**
 * The note number to scroll to when most of the notes are out of view, or null
 * when there is no reason to scroll. Prefers the notes at the visible ticks, then
 * the ones after them.
 */
export const getNoteNumberToReveal = (
  notes: readonly Note[],
  tickRange: Range,
  noteNumberRange: Range,
): number | null => {
  const [startTick, endTick] = tickRange
  const following = notes.filter((n) => n.tick + n.duration > startTick)
  const visible = following.filter((n) => n.tick < endTick)
  const candidates = [visible, following, notes].find((n) => n.length > 0)

  if (candidates === undefined) {
    return null
  }
  const [lowest, highest] = noteNumberRange
  const inView = candidates.filter(
    (n) => n.noteNumber >= lowest && n.noteNumber <= highest,
  )
  if (inView.length * 2 >= candidates.length) {
    return null
  }
  const noteNumbers = candidates.map((n) => n.noteNumber).sort((a, b) => a - b)
  return noteNumbers[Math.floor(noteNumbers.length / 2)]
}
