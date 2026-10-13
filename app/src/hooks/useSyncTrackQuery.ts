import type { Track, TrackEvent, TrackId } from "@signal-app/core"
import { useTrackInstance } from "./internal/useTrackInstance"
import { useDerivedValue } from "./useDerivedValue"

const noopSubscribe = () => {}

export function useSyncTrackQueryInternal<T>(
  track: Track | undefined,
  query: (track: Track) => T,
  predicate: (event: TrackEvent) => boolean,
): T | undefined {
  const subscribeSource = (listener: () => void) =>
    track?.subscribeEventsChanged(predicate, listener) ?? noopSubscribe

  return useDerivedValue(subscribeSource, () =>
    track ? query(track) : undefined,
  )
}

export function useSyncTrackQuery<T>(
  trackId: TrackId,
  query: (track: Track) => T,
  predicate: (event: TrackEvent) => boolean,
): T | undefined {
  "use no memo"
  const track = useTrackInstance(trackId)
  return useSyncTrackQueryInternal(track, query, predicate)
}
