import {
  type BatchUpdateOperation,
  batchUpdateNoteVelocity,
  type HumanizeRange,
  humanizeNotes,
  isNoteEvent,
  isNotUndefined,
  type NoteEvent,
  type TrackEvent,
  transposeNote,
} from "@signal-app/core"
import type { ArrangePoint } from "../entities/ArrangePoint"
import type { ArrangeSelection } from "../entities/ArrangeSelection"
import type { ArrangeEventsClipboardData } from "../entities/clipboardTypes"
import { getEventIdsInSelection, getEventsInSelection } from "../queries/items"
import type { ArrangeEditorMutator } from "./type"

// Every mutator below works on whatever events the selection covers, not
// just notes. transposeSelection/quantizeSelection/humanizeSelection/
// batchUpdateSelectionVelocity are the exception only because their transform
// is note-specific; they skip other event types rather than excluding them
// from the selection.

// returns moved event ids, keyed by their (possibly new) track index
export const moveEvents =
  (
    eventIdForTrackIndex: { [trackIndex: number]: number[] },
    delta: ArrangePoint,
  ): ArrangeEditorMutator<{ [trackIndex: number]: number[] }> =>
  (editor) => {
    if (delta.trackIndex === 0) {
      for (const trackIndexStr in eventIdForTrackIndex) {
        const trackIndex = parseInt(trackIndexStr, 10)
        editor.updateEvents(
          trackIndex,
          eventIdForTrackIndex[trackIndex]
            .map((id) => editor.getEventById(trackIndex, id))
            .filter(isNotUndefined)
            .map((event) => ({
              id: event.id,
              tick: event.tick + delta.tick,
            })),
        )
      }
      return eventIdForTrackIndex
    }

    const moved: { sourceTrackIndex: number; events: TrackEvent[] }[] = []
    for (const trackIndexStr in eventIdForTrackIndex) {
      const trackIndex = parseInt(trackIndexStr, 10)
      moved.push({
        sourceTrackIndex: trackIndex,
        events: eventIdForTrackIndex[trackIndex]
          .map((id) => editor.getEventById(trackIndex, id))
          .filter(isNotUndefined)
          .map((event) => ({ ...event, tick: event.tick + delta.tick })),
      })
    }

    const ids: { [trackIndex: number]: number[] } = {}
    for (const { sourceTrackIndex, events } of moved) {
      const destTrackIndex = sourceTrackIndex + delta.trackIndex
      events.forEach((event) => editor.removeEvent(sourceTrackIndex, event.id))
      ids[destTrackIndex] = editor
        .addEvents(destTrackIndex, events)
        .map((event) => event.id)
    }
    return ids
  }

export const duplicateSelection =
  (selection: ArrangeSelection): ArrangeEditorMutator<ArrangeSelection> =>
  (editor) => {
    const deltaTick = selection.toTick - selection.fromTick
    const eventsByTrackIndex = getEventsInSelection(selection)(editor)

    for (const trackIndexStr in eventsByTrackIndex) {
      const trackIndex = parseInt(trackIndexStr, 10)
      editor.addEvents(
        trackIndex,
        eventsByTrackIndex[trackIndex].map((event) => ({
          ...event,
          tick: event.tick + deltaTick,
        })),
      )
    }

    return {
      fromTick: selection.fromTick + deltaTick,
      fromTrackIndex: selection.fromTrackIndex,
      toTick: selection.toTick + deltaTick,
      toTrackIndex: selection.toTrackIndex,
    }
  }

export const removeSelection =
  (selection: ArrangeSelection): ArrangeEditorMutator<void> =>
  (editor) => {
    const eventsByTrackIndex = getEventsInSelection(selection)(editor)
    for (const trackIndexStr in eventsByTrackIndex) {
      const trackIndex = parseInt(trackIndexStr, 10)
      eventsByTrackIndex[trackIndex].forEach((event) =>
        editor.removeEvent(trackIndex, event.id),
      )
    }
  }

// Rhythm tracks are skipped, because their pitches are different instruments.
export const transposeSelection =
  (
    selection: ArrangeSelection,
    deltaPitch: number,
  ): ArrangeEditorMutator<void> =>
  (editor) => {
    const eventsByTrackIndex = getEventsInSelection(selection)(editor)
    for (const trackIndexStr in eventsByTrackIndex) {
      const trackIndex = parseInt(trackIndexStr, 10)
      if (editor.isRhythmTrack(trackIndex)) {
        continue
      }
      eventsByTrackIndex[trackIndex]
        .filter(isNoteEvent)
        .forEach((note: NoteEvent) =>
          editor.updateEvent(trackIndex, note.id, {
            noteNumber: transposeNote(deltaPitch)(note).noteNumber,
          }),
        )
    }
  }

export const quantizeSelection =
  (
    selection: ArrangeSelection,
    quantizeRound: (tick: number) => number,
  ): ArrangeEditorMutator<void> =>
  (editor) => {
    const eventsByTrackIndex = getEventsInSelection(selection)(editor)
    for (const trackIndexStr in eventsByTrackIndex) {
      const trackIndex = parseInt(trackIndexStr, 10)
      eventsByTrackIndex[trackIndex]
        .filter(isNoteEvent)
        .forEach((note: NoteEvent) =>
          editor.updateEvent(trackIndex, note.id, {
            tick: quantizeRound(note.tick),
          }),
        )
    }
  }

export const humanizeSelection =
  (
    selection: ArrangeSelection,
    range: HumanizeRange,
    random?: () => number,
  ): ArrangeEditorMutator<void> =>
  (editor) => {
    const eventIdsByTrackIndex = getEventIdsInSelection(selection)(editor)
    for (const trackIndexStr in eventIdsByTrackIndex) {
      const trackIndex = parseInt(trackIndexStr, 10)
      editor.updateEvents(
        trackIndex,
        humanizeNotes(
          editor.getEvents(trackIndex).filter(isNoteEvent),
          eventIdsByTrackIndex[trackIndex],
          range,
          random,
        ),
      )
    }
  }

export const batchUpdateSelectionVelocity =
  (
    selection: ArrangeSelection,
    operation: BatchUpdateOperation,
  ): ArrangeEditorMutator<void> =>
  (editor) => {
    const eventsByTrackIndex = getEventsInSelection(selection)(editor)
    for (const trackIndexStr in eventsByTrackIndex) {
      const trackIndex = parseInt(trackIndexStr, 10)
      eventsByTrackIndex[trackIndex]
        .filter(isNoteEvent)
        .forEach((note: NoteEvent) =>
          editor.updateEvent(trackIndex, note.id, {
            velocity: batchUpdateNoteVelocity(operation)(note).velocity,
          }),
        )
    }
  }

export const pasteEventsAt =
  (
    data: ArrangeEventsClipboardData,
    position: number,
    selectedTrackIndex: number,
  ): ArrangeEditorMutator<void> =>
  (editor) => {
    const trackCount = editor.trackCount
    const isRulerSelected = selectedTrackIndex < 0
    const trackNumberOffset = isRulerSelected
      ? 0
      : -data.selectedTrackIndex + selectedTrackIndex

    for (const trackIndexStr in data.events) {
      const destTrackIndex = parseInt(trackIndexStr, 10) + trackNumberOffset
      if (destTrackIndex >= trackCount) {
        continue
      }
      const events = data.events[trackIndexStr] as readonly TrackEvent[]
      editor.addEvents(
        destTrackIndex,
        events.map((event) => ({ ...event, tick: event.tick + position })),
      )
    }
  }
