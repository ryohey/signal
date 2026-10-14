import { useHistory } from "../../../hooks/useHistory"
import { useSongCallback } from "../../../hooks/useSongCallback"

export function useAddTrack() {
  const { pushHistory } = useHistory()
  const addNewTrack = useSongCallback((song) => song.addNewTrack())

  return () => {
    pushHistory()
    addNewTrack()
  }
}
