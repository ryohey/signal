import { filter, isNotUndefined, map } from "@signal-app/core"
import { flow } from "lodash-es"
import {
  filterNotesInSelection,
  findNeighborNote,
  type NoteCopy,
  type NoteEvent,
  type NoteSelection,
  toId,
} from "../entities"
import type { PianoRollEditorQuery } from "./type"

export const getNotesByIds =
  (ids: readonly number[]): PianoRollEditorQuery<readonly NoteEvent[]> =>
  (editor) =>
    ids.map(editor.getNoteById).filter(isNotUndefined)

// For copies, which are not linked to the lyrics of the original notes
export const getNotesWithLyrics =
  (
    ids: readonly number[],
  ): PianoRollEditorQuery<readonly (NoteEvent & NoteCopy)[]> =>
  (editor) =>
    getNotesByIds(ids)(editor).map((note) => {
      const lyric = editor.getNoteLyric(note.id)
      return lyric === undefined ? note : { ...note, lyric }
    })

export const getNeighborNote =
  (
    deltaIndex: number,
    selectedNoteIds: readonly number[],
  ): PianoRollEditorQuery<NoteEvent | null> =>
  (editor) => {
    const selectedNotes = getNotesByIds(selectedNoteIds)(editor)
    const allNotes = editor.getAllNotes()
    return findNeighborNote(deltaIndex, selectedNotes, allNotes)
  }

export const getAllNoteIds =
  (): PianoRollEditorQuery<readonly number[]> => (editor) =>
    editor.getAllNotes().map(toId)

export const getNoteIdsOfPitch =
  (noteNumber: number): PianoRollEditorQuery<readonly number[]> =>
  (editor) =>
    editor
      .getAllNotes()
      .filter((note) => note.noteNumber === noteNumber)
      .map(toId)

const getNotesInSelection =
  (selection: NoteSelection): PianoRollEditorQuery<readonly NoteEvent[]> =>
  (editor) =>
    flow(editor.getAllNotes, filter(filterNotesInSelection(selection)))()

export const getNoteIdsInSelection = (
  selection: NoteSelection,
): PianoRollEditorQuery<readonly number[]> =>
  flow(getNotesInSelection(selection), map(toId))
