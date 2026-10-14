import { isSetTempoEvent, UNASSIGNED_TRACK_ID } from "@signal-app/core"
import { DEFAULT_TEMPO } from "@signal-app/player"
import { usePlayerPosition } from "../../../hooks/usePlayer"
import { useSongSelector } from "../../../hooks/useSongSelector"
import { useSyncTrackQuery } from "../../../hooks/useSyncTrackQuery"

// Tempo of the conductor track at the current playback position
export function useCurrentTempo() {
  const conductorTrackId = useSongSelector(
    (song) => song.conductorTrack?.id ?? UNASSIGNED_TRACK_ID,
  )
  const position = usePlayerPosition()
  return (
    useSyncTrackQuery(
      conductorTrackId,
      (track) => track.getTempo(position),
      isSetTempoEvent,
    ) ?? DEFAULT_TEMPO
  )
}
