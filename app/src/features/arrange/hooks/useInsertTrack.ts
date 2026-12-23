import { useHistory } from "../../../hooks/useHistory"
import { useSongCallback } from "../../../hooks/useSongCallback"

export const useInsertTrack = () => {
  const { pushHistory } = useHistory()
  const insertNewTrack = useSongCallback((song, trackIndex: number) => {
    song.insertNewTrack(trackIndex)
  })

  return (trackIndex: number) => {
    pushHistory()
    insertNewTrack(trackIndex)
  }
}
