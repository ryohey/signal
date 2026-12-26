import { createLyricsEditor } from "@signal-app/lyrics-editor"
import type { FC, ReactNode } from "react"
import { useTrackEditor } from "../../../hooks/useTrackEditor"
import { usePianoRoll } from "../../piano-roll/hooks/usePianoRoll"
import { LyricsEditorContext } from "../hooks/useLyricsEditor"

export const LyricsEditorProvider: FC<{ children: ReactNode }> = ({
  children,
}) => {
  const { selectedTrackId } = usePianoRoll()
  const lyricsEditor = useTrackEditor(selectedTrackId, createLyricsEditor)

  if (lyricsEditor === undefined) {
    return null
  }

  return (
    <LyricsEditorContext value={lyricsEditor}>{children}</LyricsEditorContext>
  )
}
