import { usePlayer } from "../../../hooks/usePlayer"
import { useSongCallback } from "../../../hooks/useSongCallback"

export function useChangeTempo() {
  const { position, setCurrentTempo } = usePlayer()
  const setTempo = useSongCallback((song, bpm: number, tick: number) => {
    song.conductorTrack?.setTempo(bpm, tick)
  })

  return (bpm: number) => {
    setTempo(bpm, position)
    setCurrentTempo(bpm)
  }
}
