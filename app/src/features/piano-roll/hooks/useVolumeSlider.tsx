import {
  isVolumeEvent,
  type Track,
  type TrackId,
  volumeMidiEvent,
} from "@signal-app/core"
import { useState } from "react"
import { useHistory } from "../../../hooks/useHistory"
import { usePlayer } from "../../../hooks/usePlayer"
import { useSyncTrackQuery } from "../../../hooks/useSyncTrackQuery"
import { useTrackCallback } from "../../../hooks/useTrackCallback"
import { useTrackSelector } from "../../../hooks/useTrackSelector"
import { usePianoRoll } from "../hooks/usePianoRoll"

const DEFAULT_VOLUME = 100

function useCurrentVolume(trackId: TrackId) {
  const { position } = usePlayer()
  const query = (track: Track) => track.getVolume(position)?.value
  return useSyncTrackQuery(trackId, query, isVolumeEvent)
}

export function useVolumeSlider() {
  const { selectedTrackId: trackId } = usePianoRoll()
  const { position, sendEvent } = usePlayer()
  const { pushHistory } = useHistory()
  const channel = useTrackSelector(trackId, (track) => track.channel)
  const setVolume = useTrackCallback(
    trackId,
    (track, volume: number, tick: number) => track.setVolume(volume, tick),
  )
  const [isDragging, setIsDragging] = useState(false)
  const currentVolume = useCurrentVolume(trackId)

  const setTrackVolume = (volume: number) => {
    if (!isDragging) {
      // record history for the keyboard event (no dragging)
      pushHistory()
    }

    setVolume(volume, position)

    if (channel !== undefined) {
      sendEvent(volumeMidiEvent(0, channel, volume))
    }
  }

  return {
    value: currentVolume ?? DEFAULT_VOLUME,
    setValue: setTrackVolume,
    onPointerDown: () => {
      // record history only when dragging starts
      pushHistory()
      setIsDragging(true)
    },
    onPointerUp: () => {
      setIsDragging(false)
    },
  }
}
