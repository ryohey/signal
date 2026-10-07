import type { TrackId } from "@signal-app/core"
import { usePianoRoll } from "../features/piano-roll/hooks/usePianoRoll"
import { addedSet, deletedSet } from "../helpers/set"
import { useHistory } from "./useHistory"

export const useToggleGhostTrack = () => {
  "use memo"
  const { notGhostTrackIds, setNotGhostTrackIds } = usePianoRoll()
  const { pushHistory } = useHistory()

  return (trackId: TrackId) => {
    pushHistory()
    if (notGhostTrackIds.has(trackId)) {
      setNotGhostTrackIds(deletedSet(trackId))
    } else {
      setNotGhostTrackIds(addedSet(trackId))
    }
  }
}
