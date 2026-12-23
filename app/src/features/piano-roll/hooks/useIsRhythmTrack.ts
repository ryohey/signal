import { useTrackSelector } from "../../../hooks/useTrackSelector"
import { usePianoRoll } from "./usePianoRoll"

export function useIsRhythmTrack() {
  const { selectedTrackId } = usePianoRoll()
  const isRhythmTrack =
    useTrackSelector(selectedTrackId, (track) => track.isRhythmTrack) ?? false
  return isRhythmTrack
}
