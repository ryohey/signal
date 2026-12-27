import { isNoteEvent } from "@signal-app/core"
import { useEffect, useEffectEvent } from "react"
import { useTickScroll } from "../../../hooks/useTickScroll"
import { useTrackCallback } from "../../../hooks/useTrackCallback"
import { songStore } from "../../../services/services"
import { getNoteNumberToReveal } from "../helpers/getNoteNumberToReveal"
import { useKeyScroll } from "./useKeyScroll"
import { usePianoRoll } from "./usePianoRoll"

/**
 * Scrolls to the notes of a track that was just opened. A phone shows only two
 * octaves, so they are often above or below them.
 */
export const useRevealNotes = () => {
  const { selectedTrackId } = usePianoRoll()
  const { tickRange } = useTickScroll()
  const { transform, scrollTop, setScrollTop, canvasHeight } = useKeyScroll()
  const getNotes = useTrackCallback(selectedTrackId, (track) =>
    track.events.filter(isNoteEvent),
  )

  const reveal = useEffectEvent(() => {
    const noteNumber = getNoteNumberToReveal(getNotes() ?? [], tickRange, [
      transform.getNoteNumberFractional(scrollTop + canvasHeight),
      transform.getNoteNumberFractional(scrollTop),
    ])
    if (noteNumber !== null) {
      setScrollTop(transform.getY(noteNumber) - canvasHeight / 2)
    }
  })

  const isReady = canvasHeight > 0

  useEffect(() => {
    if (isReady) {
      reveal()
    }
  }, [isReady, selectedTrackId])

  useEffect(() => {
    let frame = 0
    const unsubscribe = songStore.subscribeSongLoaded(() => {
      // after the first track is selected and shown
      frame = requestAnimationFrame(() => reveal())
    })
    return () => {
      unsubscribe()
      cancelAnimationFrame(frame)
    }
  }, [])
}
