import { useSong } from "./useSong"

export function useConductorTrack() {
  "use memo"
  const { conductorTrack } = useSong()

  return {
    setTempo: (tick: number, bpm: number) => {
      conductorTrack?.setTempo(tick, bpm)
    },
  }
}
