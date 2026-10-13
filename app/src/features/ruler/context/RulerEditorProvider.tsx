import { createRulerEditor } from "@signal-app/ruler-editor"
import type { FC, ReactNode } from "react"
import { useConductorTrackEditor } from "../../../hooks/useSongEditor"
import { RulerEditorContext } from "../hooks/useRulerEditor"

export const RulerEditorProvider: FC<{ children: ReactNode }> = ({
  children,
}) => {
  "use no memo"
  const rulerEditor = useConductorTrackEditor((conductorTrack, song) =>
    createRulerEditor(song, conductorTrack),
  )

  if (!rulerEditor) {
    return null
  }

  return <RulerEditorContext value={rulerEditor}>{children}</RulerEditorContext>
}
