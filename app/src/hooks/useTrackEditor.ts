import type { Track, TrackId } from "@signal-app/core"
import { useDisposableValue } from "./internal/useDisposableValue"
import { useMemoWithDeps } from "./internal/useMemoWithDeps"
import { useTrackInstance } from "./internal/useTrackInstance"

// Creates an editor facade for the track, and re-creates it when the track
// instance or `args` change. The factory receives the track only as an
// argument, so components never hold the instance.
// The factory should depend only on its arguments.
export function useTrackEditor<A extends unknown[], E extends object>(
  trackId: TrackId,
  factory: (track: Track, ...args: A) => E,
  ...args: A
): E | undefined {
  const track = useTrackInstance(trackId)
  return useMemoWithDeps(
    () => (track === undefined ? undefined : factory(track, ...args)),
    [track, ...args],
  )
}

// Like useTrackEditor, for an editor that subscribes to the track and must be
// disposed. It is created in an effect so StrictMode's simulated remount gets
// a fresh editor instead of a disposed one, so it is undefined on the first
// render.
export function useDisposableTrackEditor<
  A extends unknown[],
  E extends { dispose: () => void },
>(
  trackId: TrackId,
  factory: (track: Track, ...args: A) => E,
  ...args: A
): E | undefined {
  const track = useTrackInstance(trackId)
  return useDisposableValue(
    () => (track === undefined ? undefined : factory(track, ...args)),
    [track, ...args],
  )
}
