import type { Song, Track } from "@signal-app/core"
import { useConductorTrackInstance } from "./internal/useConductorTrackInstance"
import { useDisposableValue } from "./internal/useDisposableValue"
import { useSongInstance } from "./internal/useSongInstance"

// Creates an editor facade for the current song, and re-creates it when the
// song is replaced or `args` change.
// The factory should depend only on its arguments.
export function useSongEditor<A extends unknown[], E extends object>(
  factory: (song: Song, ...args: A) => E,
  ...args: A
): E | undefined {
  const song = useSongInstance()
  return useDisposableValue(() => factory(song, ...args), [song, ...args])
}

// Creates an editor facade for the conductor track, and re-creates it when
// the song or its conductor track changes.
// The factory should depend only on its arguments.
export function useConductorTrackEditor<E extends object>(
  factory: (conductorTrack: Track, song: Song) => E,
): E | undefined {
  const song = useSongInstance()
  const conductorTrack = useConductorTrackInstance()
  return useDisposableValue(
    () =>
      conductorTrack === undefined ? undefined : factory(conductorTrack, song),
    [song, conductorTrack],
  )
}
