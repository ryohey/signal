// Index of a track that was at `index` after another track is inserted at `insertedIndex`
export const trackIndexAfterInsert = (index: number, insertedIndex: number) =>
  index >= insertedIndex ? index + 1 : index

// Index of a track that was at `index` after the track at `from` is moved to `to`
export const trackIndexAfterMove = (
  index: number,
  from: number,
  to: number,
) => {
  if (index === from) {
    return to
  }
  if (from < index && index <= to) {
    return index - 1
  }
  if (to <= index && index < from) {
    return index + 1
  }
  return index
}

// Tracks from `fromTrackIndex` up to, but not including, `toTrackIndex`
interface TrackRange {
  readonly fromTrackIndex: number
  readonly toTrackIndex: number
}

// The range that covers the same tracks after another track is inserted.
// A track that is inserted between them becomes part of the range.
export const trackRangeAfterInsert = <T extends TrackRange>(
  range: T,
  insertedIndex: number,
): T => ({
  ...range,
  fromTrackIndex: trackIndexAfterInsert(range.fromTrackIndex, insertedIndex),
  toTrackIndex:
    trackIndexAfterInsert(range.toTrackIndex - 1, insertedIndex) + 1,
})

// The range that covers the same tracks after a track is moved, or null when
// the moved track enters or leaves it, since it can no longer be contiguous.
export const trackRangeAfterMove = <T extends TrackRange>(
  range: T,
  from: number,
  to: number,
): T | null => {
  const isInRange = (index: number) =>
    range.fromTrackIndex <= index && index < range.toTrackIndex
  if (isInRange(from) || isInRange(to)) {
    return null
  }
  return {
    ...range,
    fromTrackIndex: trackIndexAfterMove(range.fromTrackIndex, from, to),
    toTrackIndex: trackIndexAfterMove(range.toTrackIndex - 1, from, to) + 1,
  }
}
