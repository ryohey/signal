import { useHistory } from "../../../hooks/useHistory"
import { useSongCallback } from "../../../hooks/useSongCallback"

export const useSetLoop = () => {
  const { pushHistory } = useHistory()
  const setLoopBegin = useSongCallback((song, tick: number) =>
    song.setLoopBegin(tick),
  )
  const setLoopEnd = useSongCallback((song, tick: number) =>
    song.setLoopEnd(tick),
  )

  return {
    setLoopBegin: (tick: number) => {
      pushHistory()
      setLoopBegin(tick)
    },
    setLoopEnd: (tick: number) => {
      pushHistory()
      setLoopEnd(tick)
    },
  }
}
