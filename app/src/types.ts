import type { Song, Track } from "@signal-app/core"

export type DistributiveOmit<T, K extends PropertyKey> = T extends unknown
  ? Omit<T, K>
  : never

export type Branded<T, U> = T & { __brand: U }
export type { Unsubscribe } from "@signal-app/observable"

// Values read during render must not be mutable core objects.
// Select values or IDs instead, and access instances in callbacks.
export type NotCoreObject<T> = T extends
  | Song
  | Track
  | readonly (Song | Track)[]
  ? never
  : T
