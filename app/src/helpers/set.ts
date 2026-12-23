export const deletedSet =
  <T>(value: T) =>
  (set: ReadonlySet<T>): Set<T> => {
    const result = new Set(set)
    result.delete(value)
    return result
  }

export const addedSet =
  <T>(value: T) =>
  (set: ReadonlySet<T>): Set<T> => {
    const result = new Set(set)
    result.add(value)
    return result
  }
