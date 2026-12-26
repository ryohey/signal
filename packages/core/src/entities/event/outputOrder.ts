import {
  isBankLSBEvent,
  isBankMSBEvent,
  isNoteEvent,
  isProgramChangeEvent,
} from "./identify"
import { isSF1ReferenceEvent } from "./sf1Reference"
import type { TrackEvent } from "./TrackEvent"

// A reference to an sf1 instrument wins over a program change on the same tick,
// so it goes after the last one there, and before the notes that it plays
const placeSF1References = <T extends TrackEvent>(events: readonly T[]) => {
  const references = events.filter(isSF1ReferenceEvent)
  if (references.length === 0) {
    return events
  }
  const sorted = events.filter((e) => !isSF1ReferenceEvent(e))
  for (const reference of references) {
    const isSameTick = (e: TrackEvent) => e.tick === reference.tick
    const programChangeIndex = sorted.findLastIndex(
      (e) =>
        isSameTick(e) && (isProgramChangeEvent(e) || isSF1ReferenceEvent(e)),
    )
    const nextIndex = sorted.findIndex(
      (e) => e.tick > reference.tick || (isSameTick(e) && isNoteEvent(e)),
    )
    const index =
      programChangeIndex >= 0
        ? programChangeIndex + 1
        : nextIndex >= 0
          ? nextIndex
          : sorted.length
    sorted.splice(index, 0, reference as TrackEvent as T)
  }
  return sorted
}

/**
 * Puts the events on the same tick in the order that they need to be sent:
 * the bank selects, the program change they belong to, the sf1 instrument that
 * replaces it, and the notes that are played with it. Nothing else moves, and nothing moves past a system
 * exclusive (such as a reset). The events must already be ordered by tick,
 * like a track's events are.
 */
export const sortForOutput = <T extends TrackEvent>(
  events: readonly T[],
): readonly T[] => {
  // Events are stored in the order they were added, so a bank select added to
  // an existing program change would otherwise come after it, and a program
  // change added to existing notes would come after them and miss them. An
  // imported file with such an order is also sent in the new one. We keep that
  // because a bank select or a note on the same tick almost always belongs to
  // that program change. Notes between two program changes stay there.
  const sorted: T[] = []
  // Where the events of the current tick, or after its last system exclusive,
  // begin in sorted
  let groupIndex = 0
  // Where the first program change of the current tick went in sorted
  let programChangeIndex = -1
  for (const e of events) {
    const previous = sorted[sorted.length - 1]
    if (previous !== undefined && previous.tick !== e.tick) {
      programChangeIndex = -1
      groupIndex = sorted.length
    }
    if (e.type === "sysEx" || e.type === "dividedSysEx") {
      programChangeIndex = -1
      groupIndex = sorted.length + 1
    }
    if (programChangeIndex >= 0 && (isBankMSBEvent(e) || isBankLSBEvent(e))) {
      sorted.splice(programChangeIndex, 0, e)
      programChangeIndex++
      continue
    }
    if (programChangeIndex < 0 && isProgramChangeEvent(e)) {
      const group = sorted.splice(groupIndex)
      sorted.push(...group.filter((e) => !isNoteEvent(e)))
      programChangeIndex = sorted.length
      sorted.push(e, ...group.filter(isNoteEvent))
      continue
    }
    sorted.push(e)
  }
  return placeSF1References(sorted)
}
