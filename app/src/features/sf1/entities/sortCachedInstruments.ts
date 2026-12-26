import type { CachedInstrument } from "../../../services/InstrumentCache"

export type CacheSortKey = "name" | "font" | "size" | "downloadedAt"

export interface CacheSort {
  key: CacheSortKey
  isDescending: boolean
}

const compareText = (a: string, b: string) =>
  a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" })

const comparators: Record<
  CacheSortKey,
  (a: CachedInstrument, b: CachedInstrument) => number
> = {
  name: (a, b) => compareText(a.name, b.name),
  font: (a, b) => compareText(a.font, b.font),
  size: (a, b) => a.size - b.size,
  downloadedAt: (a, b) => a.downloadedAt - b.downloadedAt,
}

export const sortCachedInstruments = (
  items: readonly CachedInstrument[],
  { key, isDescending }: CacheSort,
) =>
  [...items].sort(
    (a, b) =>
      comparators[key](a, b) * (isDescending ? -1 : 1) ||
      comparators.name(a, b),
  )

/**
 * The same column again turns the order around. The largest and the newest
 * come first, since they are what people look for to free space.
 */
export const nextCacheSort = (
  current: CacheSort,
  key: CacheSortKey,
): CacheSort => ({
  key,
  isDescending:
    current.key === key
      ? !current.isDescending
      : key === "size" || key === "downloadedAt",
})
