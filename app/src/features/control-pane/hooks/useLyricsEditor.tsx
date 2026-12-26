import type { LyricsEditor } from "@signal-app/lyrics-editor"
import { createContext, use } from "react"

export const LyricsEditorContext = createContext<LyricsEditor | undefined>(
  undefined,
)

export function useLyricsEditor(): LyricsEditor {
  const lyricsEditor = use(LyricsEditorContext)
  if (lyricsEditor === undefined) {
    throw new Error(
      "useLyricsEditor must be used within a LyricsEditorProvider",
    )
  }
  return lyricsEditor
}
