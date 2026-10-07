import { useHistory } from "../../../hooks/useHistory"
import { useSong } from "../../../hooks/useSong"

export const useInsertTrack = () => {
  const { pushHistory } = useHistory()
  const { insertNewTrack } = useSong()

  return (trackIndex: number) => {
    pushHistory()
    insertNewTrack(trackIndex)
  }
}
