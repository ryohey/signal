import { isLyricsEvent, isNoteEvent, type Track } from "@signal-app/core"
import type { Unsubscribe } from "@signal-app/observable"
import { getLyricItems, type LyricItem } from "./entities/LyricItem"

export const createLyricsEditor = (track: Track) => ({
  getItems: (): readonly LyricItem[] => getLyricItems(track.getEvents()),

  observeItems: (listener: () => void): Unsubscribe =>
    track.subscribeEventsChanged(
      (e) => isNoteEvent(e) || isLyricsEvent(e),
      listener,
    ),

  // An empty text removes the lyric
  setText: (
    { noteId, lyricId }: Pick<LyricItem, "noteId" | "lyricId">,
    text: string,
  ): void =>
    track.transaction(() => {
      if (lyricId === undefined) {
        if (noteId !== undefined) {
          track.setNoteLyric(noteId, text)
        }
      } else if (text === "") {
        track.removeEvent(lyricId)
      } else {
        track.updateEvent(lyricId, { text })
        track.linkLyric(lyricId)
      }
    }),
})

export type LyricsEditor = ReturnType<typeof createLyricsEditor>
