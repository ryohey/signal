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
