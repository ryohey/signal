import { useToggleGhostTrack } from "../../../hooks/useToggleGhostTrack"
import { usePianoRoll } from "./usePianoRoll"

export const useToggleGhost = () => {
  "use memo"
  const { selectedTrackId } = usePianoRoll()
  const toggleGhostTrack = useToggleGhostTrack()

  return () => toggleGhostTrack(selectedTrackId)
}
