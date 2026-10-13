import type { Song, SongStore } from "@signal-app/core"
import { useStores } from "./useStores"

// The compiler rejects assigning to a value returned from a hook,
// so the assignment happens in a plain function.
const replaceSong = (songStore: SongStore, song: Song) => {
  songStore.song = song
}

// Replaces the current song without resetting the UI. Use useSetSong to open
// a different song.
export function useReplaceSong() {
  const { songStore } = useStores()
  return (song: Song) => replaceSong(songStore, song)
}
