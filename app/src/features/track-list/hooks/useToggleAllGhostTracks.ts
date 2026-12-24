import { useSongCallback } from "../../../hooks/useSongCallback"
import { usePianoRoll } from "../../piano-roll/hooks/usePianoRoll"

export const useToggleAllGhostTracks = () => {
  const { notGhostTrackIds, setNotGhostTrackIds } = usePianoRoll()
  const getTrackIds = useSongCallback((song) => song.trackIds)

  return () => {
    const trackIds = getTrackIds()
    if (notGhostTrackIds.size > Math.floor(trackIds.length / 2)) {
      setNotGhostTrackIds(new Set())
    } else {
      setNotGhostTrackIds(new Set(trackIds))
    }
  }
}
