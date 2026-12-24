import type { Song, Track } from "@signal-app/core"

// Values read during render must not be mutable core objects.
// Select values or IDs instead, and access instances in callbacks.
export type NotCoreObject<T> = T extends
  | Song
  | Track
  | readonly (Song | Track)[]
  ? never
  : T
