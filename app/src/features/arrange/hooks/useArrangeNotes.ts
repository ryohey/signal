import { trackColorToVec4 } from "@signal-app/core"
import { groupBy } from "lodash-es"
import { useDerivedValue } from "../../../hooks/useDerivedValue"
import { useArrangeEditor } from "./useArrangeEditor"
import { useArrangeNoteTransform } from "./useArrangeNoteTransform"
import { useArrangeTransform } from "./useArrangeTransform"

const NOTE_RECT_HEIGHT = 1

// One group for each track, since a track has one color. It is null for a track
// without a color of its own.
export function useArrangeNotes() {
  const { trackTransform } = useArrangeTransform()
  const { transform } = useArrangeNoteTransform()
  const arrangeEditor = useArrangeEditor()

  const notes = useDerivedValue(
    arrangeEditor.observeItems,
    arrangeEditor.listNotes,
  )

  const notesByTrack = groupBy(notes, (note) => note.trackId)

  return Object.entries(notesByTrack).map(([trackId, notes]) => {
    const { trackColor } = notes[0]
    return {
      trackId,
      color: trackColor === undefined ? null : trackColorToVec4(trackColor),
      rects: notes.map((note) => {
        const rect = transform.getRect(note)
        return {
          ...rect,
          height: NOTE_RECT_HEIGHT,
          y: trackTransform.getY(note.trackIndex) + rect.y,
        }
      }),
    }
  })
}
