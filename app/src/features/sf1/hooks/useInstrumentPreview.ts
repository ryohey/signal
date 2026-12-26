import type { SF1Instrument } from "@signal-app/sf1"
import { useToast } from "dialog-hooks"
import { useEffect, useRef, useState } from "react"
import { useLocalization } from "../../../localize/useLocalization"
import { instrumentPreviewer, sf1Client } from "../../../services/services"

export interface InstrumentPreview {
  sha256: string
  // false while the file is loading
  isPlaying: boolean
}

/** Downloads an instrument of the registry and plays a few notes with it */
export const useInstrumentPreview = () => {
  const [preview, setPreview] = useState<InstrumentPreview | null>(null)
  const controllerRef = useRef<AbortController | null>(null)
  const toast = useToast()
  const localized = useLocalization()

  const abort = () => {
    controllerRef.current?.abort()
    controllerRef.current = null
    instrumentPreviewer.stop()
  }

  useEffect(
    () => () => {
      controllerRef.current?.abort()
      instrumentPreviewer.stop()
    },
    [],
  )

  const stop = () => {
    abort()
    setPreview(null)
  }

  const play = async (
    { sha256, file }: SF1Instrument,
    isRhythmTrack: boolean,
  ) => {
    abort()
    const controller = new AbortController()
    controllerRef.current = controller
    const { signal } = controller
    setPreview({ sha256, isPlaying: false })
    try {
      const data = await sf1Client.getInstrumentFile(sha256, { file, signal })
      if (signal.aborted) {
        return
      }
      await instrumentPreviewer.play(data, isRhythmTrack, () => {
        if (!signal.aborted) {
          setPreview({ sha256, isPlaying: true })
        }
      })
    } catch (e) {
      if (!signal.aborted) {
        console.warn("Failed to preview an sf1 instrument", e)
        toast.error(localized["sf1-preview-failed"])
      }
    }
    if (!signal.aborted) {
      setPreview(null)
    }
  }

  return { preview, play, stop }
}
