import { usePlayer } from "../../../hooks/usePlayer"
import { useSongCallback } from "../../../hooks/useSongCallback"

export function useChangeTempo() {
  const { setCurrentTempo, getPosition } = usePlayer()
  const setTempo = useSongCallback((song, bpm: number, tick: number) => {
    song.conductorTrack?.setTempo(bpm, tick)
  })

  return (bpm: number) => {
    setTempo(bpm, getPosition())
    setCurrentTempo(bpm)
  }
}
