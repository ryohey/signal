import type { TrackId } from "@signal-app/core"
import { usePianoRoll } from "../features/piano-roll/hooks/usePianoRoll"
import { addedSet, deletedSet } from "../helpers/set"

export const useToggleGhostTrack = () => {
  const { notGhostTrackIds, setNotGhostTrackIds } = usePianoRoll()

  return (trackId: TrackId) => {
    if (notGhostTrackIds.has(trackId)) {
      setNotGhostTrackIds(deletedSet(trackId))
    } else {
      setNotGhostTrackIds(addedSet(trackId))
    }
  }
}
