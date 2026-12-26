export interface NoteEvent {
  id: number
  tick: number
  duration: number
  noteNumber: number
  velocity: number
}

// What is needed to make a copy of a note
export type NoteCopy = Omit<NoteEvent, "id"> & { lyric?: string }
