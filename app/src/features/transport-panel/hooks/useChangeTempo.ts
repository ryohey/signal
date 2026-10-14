import { usePlayer } from "../../../hooks/usePlayer"
import { usePlayerCallback } from "../../../hooks/usePlayerCallback"
import { useSongCallback } from "../../../hooks/useSongCallback"

export function useChangeTempo() {
  const { setCurrentTempo } = usePlayer()
  const getPosition = usePlayerCallback((player) => player.position)
  const setTempo = useSongCallback((song, bpm: number, tick: number) => {
    song.conductorTrack?.setTempo(bpm, tick)
  })

  return (bpm: number) => {
    setTempo(bpm, getPosition())
    setCurrentTempo(bpm)
  }
}
