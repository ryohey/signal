import {
  moveEvent,
  type NoteCopy,
  type NoteEvent,
  type PianoNotesClipboardData,
} from "../entities"
import { addNotes } from "./mutations"
import type { PianoRollEditorMutator } from "./type"

export const addClipboardNotes =
  (
    data: PianoNotesClipboardData,
    tick: number,
  ): PianoRollEditorMutator<readonly NoteEvent[]> =>
  (editor) =>
    addNotes(editor)(data.notes.map((note: NoteCopy) => moveEvent(tick)(note)))
