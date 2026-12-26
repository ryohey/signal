import type { NoteEvent } from "../entities"

export interface PianoRollQueryContext {
  getNoteById: (id: number) => NoteEvent | undefined
  getNoteLyric: (id: number) => string | undefined
  getAllNotes: () => readonly NoteEvent[]
}

export type PianoRollEditorQuery<R> = (context: PianoRollQueryContext) => R
