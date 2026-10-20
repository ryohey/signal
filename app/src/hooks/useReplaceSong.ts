import type { Song } from "@signal-app/core"
import { songStore } from "../services/services"

// Replaces the current song without resetting the UI. Use useSetSong to open
// a different song.
export function useReplaceSong() {
  return (song: Song) => {
    songStore.song = song
  }
}
