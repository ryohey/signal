import type { Track, TrackId } from "@signal-app/core"
import { useDisposableValue } from "./internal/useDisposableValue"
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
  return useDisposableValue(
    () => (track === undefined ? undefined : factory(track, ...args)),
    [track, ...args],
  )
}
