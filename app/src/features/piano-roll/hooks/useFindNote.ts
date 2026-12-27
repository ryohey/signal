import { isNoteEvent } from "@signal-app/core"
import type { Point, Rect } from "@signal-app/geometry"
import { minBy } from "lodash-es"
import { useTrackCallback } from "../../../hooks/useTrackCallback"
import { useIsRhythmTrack } from "./useIsRhythmTrack"
import { useNoteCoordTransform } from "./useNoteCoordTransform"
import { usePianoRoll } from "./usePianoRoll"

const getDistance = (rect: Rect, { x, y }: Point) =>
  Math.hypot(
    Math.max(rect.x - x, x - (rect.x + rect.width), 0),
    Math.max(rect.y - y, y - (rect.y + rect.height), 0),
  )

/** Finds the note under a finger, or the closest one within `slop` pixels. */
export const useFindNote = () => {
  const { selectedTrackId } = usePianoRoll()
  const { transform } = useNoteCoordTransform()
  const isRhythmTrack = useIsRhythmTrack()
  const getNotes = useTrackCallback(selectedTrackId, (track) =>
    track.events.filter(isNoteEvent),
  )

  return (local: Point, slop = 0) => {
    const candidates = (getNotes() ?? [])
      .map((note) => ({
        note,
        distance: getDistance(
          isRhythmTrack ? transform.getDrumRect(note) : transform.getRect(note),
          local,
        ),
      }))
      .filter(({ distance }) => distance <= slop)
    return minBy(candidates, (c) => c.distance)?.note
  }
}
