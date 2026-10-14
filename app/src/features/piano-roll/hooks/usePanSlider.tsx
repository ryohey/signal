import {
  isPanEvent,
  panMidiEvent,
  type Track,
  type TrackId,
} from "@signal-app/core"
import { useState } from "react"
import { useHistory } from "../../../hooks/useHistory"
import { usePlayer, usePlayerPosition } from "../../../hooks/usePlayer"
import { usePlayerCallback } from "../../../hooks/usePlayerCallback"
import { useSyncTrackQuery } from "../../../hooks/useSyncTrackQuery"
import { useTrackCallback } from "../../../hooks/useTrackCallback"
import { useTrackSelector } from "../../../hooks/useTrackSelector"
import { usePianoRoll } from "./usePianoRoll"

const PAN_CENTER = 64

function useCurrentPan(trackId: TrackId) {
  const position = usePlayerPosition()
  const query = (track: Track) => track?.getPan(position)?.value
  return useSyncTrackQuery(trackId, query, isPanEvent)
}

export function usePanSlider() {
  const { selectedTrackId: trackId } = usePianoRoll()
  const { sendEvent } = usePlayer()
  const getPosition = usePlayerCallback((player) => player.position)
  const { pushHistory } = useHistory()
  const channel = useTrackSelector(trackId, (track) => track.channel)
  const setPan = useTrackCallback(trackId, (track, pan: number, tick: number) =>
    track.setPan(pan, tick),
  )
  const [isDragging, setIsDragging] = useState(false)
  const currentPan = useCurrentPan(trackId)

  const setTrackPan = (pan: number) => {
    if (!isDragging) {
      // record history for the keyboard event (no dragging)
      pushHistory()
    }

    setPan(pan, getPosition())

    if (channel !== undefined) {
      sendEvent(panMidiEvent(0, channel, pan))
    }
  }

  return {
    value: currentPan ?? PAN_CENTER,
    setValue: setTrackPan,
    defaultValue: PAN_CENTER,
    onPointerDown: () => {
      pushHistory()
      setIsDragging(true)
    },
    onPointerUp: () => {
      setIsDragging(false)
    },
  }
}
