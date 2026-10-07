import type { Track, TrackEvent, TrackId } from "@signal-app/core"
import { useDerivedValue } from "./useDerivedValue"
import { useSong } from "./useSong"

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
  const { getTrack } = useSong()
  const track = getTrack(trackId)
  return useSyncTrackQueryInternal(track, query, predicate)
}
