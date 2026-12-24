import type { Track, TrackId } from "@signal-app/core"
import { songStore } from "../services/services"

// Passes the track at call time, so the callback never holds a stale track.
// Returns undefined without calling the callback if the track does not exist.
// The callback should depend only on the track and its arguments. Do not
// capture variables from the component; compose them outside instead.
export function useTrackCallback<A extends unknown[], R>(
  trackId: TrackId,
  callback: (track: Track, ...args: A) => R,
): (...args: A) => R | undefined {
  return (...args) => {
    const track = songStore.song.getTrack(trackId)
    return track === undefined ? undefined : callback(track, ...args)
  }
}
