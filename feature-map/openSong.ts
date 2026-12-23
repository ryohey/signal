import { songFromMidi, songToMidi } from "@signal-app/core"
import {
  loadSong,
  midiToSongState,
  songFileToMidi,
} from "@signal-app/feature-replay"

// Opens a song of this folder without the app. Tracks are in file order, after
// the conductor track.
export const openSong = (name: string) => {
  const song = songFromMidi(songFileToMidi(loadSong(import.meta.dirname, name)))
  const [conductorTrack, ...tracks] = song.tracks
  return {
    song,
    conductorTrack,
    tracks,
    readState: () => midiToSongState(songToMidi(song)),
  }
}
