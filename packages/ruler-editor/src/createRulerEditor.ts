import type { Track } from "@signal-app/core"
import { type RulerSong, SongRulerEditor } from "./SongRulerEditor"

export const createRulerEditor = (song: RulerSong, conductorTrack: Track) =>
  new SongRulerEditor(song, conductorTrack)
export type RulerEditor = ReturnType<typeof createRulerEditor>
