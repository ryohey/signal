import type { Song } from "@signal-app/core"
import { useStores } from "./useStores"

// Passes the current song at call time, so the callback never holds a stale song.
// The callback should depend only on the song and its arguments. Do not capture
// variables from the component; compose them outside instead:
//   const markSongAsSaved = useSongCallback((song) => { song.isSaved = true })
//   return () => { markSongAsSaved(); onUserExplicitAction() }
export function useSongCallback<A extends unknown[], R>(
  callback: (song: Song, ...args: A) => R,
): (...args: A) => R {
  const { songStore } = useStores()
  return (...args) => callback(songStore.song, ...args)
}
