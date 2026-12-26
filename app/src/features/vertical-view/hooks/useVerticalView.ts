import type { TrackId } from "@signal-app/core"
import { atom, useAtom } from "jotai"
import { useSongSelector } from "../../../hooks/useSongSelector"

export const MIN_PIXELS_PER_QUARTER = 20
export const MAX_PIXELS_PER_QUARTER = 400

const shownTrackIdAtom = atom<TrackId | null>(null)
const pixelsPerQuarterAtom = atom(100)

/** The track to show, or null for all tracks. */
export function useShownTrackId() {
  const [trackId, setShownTrackId] = useAtom(shownTrackIdAtom)
  const exists = useSongSelector((song) =>
    song.trackIds.some((id) => id === trackId),
  )
  return { shownTrackId: exists ? trackId : null, setShownTrackId }
}

export function useVerticalZoom() {
  const [pixelsPerQuarter, setPixelsPerQuarter] = useAtom(pixelsPerQuarterAtom)
  return {
    pixelsPerQuarter,
    setPixelsPerQuarter: (value: number) =>
      setPixelsPerQuarter(
        Math.min(
          MAX_PIXELS_PER_QUARTER,
          Math.max(MIN_PIXELS_PER_QUARTER, value),
        ),
      ),
  }
}
