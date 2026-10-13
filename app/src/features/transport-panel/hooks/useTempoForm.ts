import {
  isSetTempoEvent,
  type Track,
  UNASSIGNED_TRACK_ID,
} from "@signal-app/core"
import { DEFAULT_TEMPO } from "@signal-app/player"
import { useCallback } from "react"
import { usePlayer } from "../../../hooks/usePlayer"
import { useSongCallback } from "../../../hooks/useSongCallback"
import { useSongSelector } from "../../../hooks/useSongSelector"
import { useSyncTrackQuery } from "../../../hooks/useSyncTrackQuery"

export function useTempoForm() {
  "use no memo"
  const conductorTrackId = useSongSelector(
    (song) => song.conductorTrack?.id ?? UNASSIGNED_TRACK_ID,
  )
  const { position, setCurrentTempo } = usePlayer()
  const setTempo = useSongCallback((song, bpm: number, tick: number) => {
    song.conductorTrack?.setTempo(bpm, tick)
  })

  return {
    get tempo() {
      const { position } = usePlayer()
      const query = useCallback(
        (track: Track) => track.getTempo(position),
        [position],
      )
      return (
        useSyncTrackQuery(conductorTrackId, query, isSetTempoEvent) ??
        DEFAULT_TEMPO
      )
    },
    changeTempo: useCallback(
      (bpm: number) => {
        setTempo(bpm, position)
        setCurrentTempo(bpm)
      },
      [setTempo, position, setCurrentTempo],
    ),
  }
}
