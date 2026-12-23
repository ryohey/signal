import { useHistory } from "../../../hooks/useHistory"
import { usePlayer } from "../../../hooks/usePlayer"
import { useSongCallback } from "../../../hooks/useSongCallback"

export function useChangeTempo() {
  const { setCurrentTempo, getPosition } = usePlayer()
  const { pushHistory } = useHistory()
  const setTempo = useSongCallback((song, bpm: number, tick: number) => {
    song.conductorTrack?.setTempo(bpm, tick)
  })

  return (bpm: number) => {
    pushHistory()
    setTempo(bpm, getPosition())
    setCurrentTempo(bpm)
  }
}
