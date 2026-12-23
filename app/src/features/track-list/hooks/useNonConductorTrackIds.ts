import { useSongSelector } from "../../../hooks/useSongSelector"

export function useNonConductorTrackIds() {
  const trackIds = useSongSelector((song) => song.trackIds)
  const conductorTrackId = useSongSelector((song) => song.conductorTrack?.id)
  return trackIds.filter((id) => id !== conductorTrackId)
}
