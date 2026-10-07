import { GLFallback } from "@ryohey/webgl-react"
import type { TrackId } from "@signal-app/core"
import type { FC } from "react"
import { useGhostNoteColor } from "../../hooks/useGhostNoteColor"
import { useGhostNotes } from "../../hooks/useGhostNotes"
import { LegacyGhostNotes } from "./lagacy/LegacyGhostNotes"
import { NoteCircles } from "./NoteCircles"
import { NoteRectangles } from "./NoteRectangles"

export interface GhostNoteProps {
  zIndex: number
  trackId: TrackId
}

export const GhostNotes: FC<GhostNoteProps> = (props) => {
  "use memo"
  return (
    <GLFallback
      component={_GhostNotes}
      fallback={LegacyGhostNotes}
      {...props}
    />
  )
}

const _GhostNotes: FC<GhostNoteProps> = ({ zIndex, trackId }) => {
  "use memo"
  const { notes, isRhythmTrack } = useGhostNotes(trackId)
  const style = useGhostNoteColor(trackId)

  if (isRhythmTrack) {
    return <NoteCircles rects={notes} zIndex={zIndex} {...style} />
  }
  return <NoteRectangles rects={notes} zIndex={zIndex + 0.1} {...style} />
}
