import type { Track } from "@signal-app/core"
import { dragNote, getDraggableArea, getDraggablePosition } from "./draggable"
import type { NoteEvent } from "./entities"
import {
  addClipboardNotes,
  cloneNotes,
  duplicateNotes,
  humanizeNotes,
  quantizeNotes,
  removeNotes,
  transposeNotes,
  updateNotes,
} from "./mutations"
import {
  getAllNoteIds,
  getNeighborNote,
  getNoteIdsInSelection,
  getNoteIdsOfPitch,
  getNotesByIds,
  getNotesClipboardData,
} from "./queries"
import { TrackNoteMapper } from "./TrackNoteMapper"

export const createPianoRollEditor = (track: Track) => {
  const mapper = new TrackNoteMapper(track)

  const bindQuery =
    <A extends unknown[], R>(
      fn: (...args: A) => (context: TrackNoteMapper) => R,
    ): ((...args: A) => R) =>
    (...args: A) =>
      fn(...args)(mapper)

  // runs a composed mutation in one transaction so it emits a single change
  const bindMutation =
    <A extends unknown[], R>(
      fn: (...args: A) => (context: TrackNoteMapper) => R,
    ): ((...args: A) => R) =>
    (...args: A) =>
      track.transaction(() => fn(...args)(mapper))

  return {
    transaction: track.transaction,

    // queries

    getAllNoteIds: bindQuery(getAllNoteIds),
    getDraggableArea: bindQuery(getDraggableArea),
    getDraggablePosition: bindQuery(getDraggablePosition),
    getNeighborNote: bindQuery(getNeighborNote),
    getNoteIdsInSelection: bindQuery(getNoteIdsInSelection),
    getNoteIdsOfPitch: bindQuery(getNoteIdsOfPitch),
    getNotesByIds: bindQuery(getNotesByIds),
    getNotesClipboardData: bindQuery(getNotesClipboardData),

    // mutations

    addNote: mapper.addNote,
    removeNote: mapper.removeNote,
    updateNote: mapper.updateNote,
    updateNotes: (notes: readonly NoteEvent[]) =>
      track.transaction(() => updateNotes(mapper)(notes)),
    addClipboardNotes: bindMutation(addClipboardNotes),
    cloneNotes: bindMutation(cloneNotes),
    dragNote: bindMutation(dragNote),
    duplicateNotes: bindMutation(duplicateNotes),
    humanizeNotes: bindMutation(humanizeNotes),
    quantizeNotes: bindMutation(quantizeNotes),
    removeNotes: bindMutation(removeNotes),
    transposeNotes: bindMutation(transposeNotes),
    batchUpdateNotesVelocity: track.batchUpdateNotesVelocity,
  }
}
