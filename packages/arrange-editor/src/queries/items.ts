import {
  isEventInRange,
  isSignalTrackColorEvent,
  isTrackNameEvent,
  Range,
  type TrackEvent,
} from "@signal-app/core"
import type { ArrangeNote } from "../entities/ArrangeNote"
import type { ArrangeSelection } from "../entities/ArrangeSelection"
import type { ArrangeEventsClipboardData } from "../entities/clipboardTypes"
import type { ArrangeEditorQuery } from "./type"

// Only notes are drawn in the arrange view, so this is the display-side
// query. Selection and mutation deliberately work on every event type.
export const listNotes: ArrangeEditorQuery<readonly ArrangeNote[]> = (editor) =>
  editor.getArrangeNotes()

// The name and the color are events at the start of a track, but they belong to
// the track and not to a range of time. They stay when the range is edited.
const isTrackAttribute = (event: TrackEvent) =>
  isTrackNameEvent(event) || isSignalTrackColorEvent(event)

const selectionPredicate = (selection: ArrangeSelection) => {
  const inRange = isEventInRange(
    Range.create(selection.fromTick, selection.toTick),
  )
  return (event: TrackEvent) => inRange(event) && !isTrackAttribute(event)
}

// Controllers and other non-note events travel with the selection too.
const collectSelection =
  <T>(
    selection: ArrangeSelection,
    project: (event: TrackEvent) => T,
  ): ArrangeEditorQuery<Record<number, T[]>> =>
  (editor) => {
    const matches = selectionPredicate(selection)
    const result: Record<number, T[]> = {}
    for (let i = selection.fromTrackIndex; i < selection.toTrackIndex; i++) {
      const items: T[] = []
      for (const event of editor.getEvents(i)) {
        if (matches(event)) {
          items.push(project(event))
        }
      }
      result[i] = items
    }
    return result
  }

export const getEventIdsInSelection = (selection: ArrangeSelection) =>
  collectSelection(selection, (event) => event.id)

export const getEventsInSelection = (selection: ArrangeSelection) =>
  collectSelection(selection, (event) => event)

export const hasEventsInSelection =
  (selection: ArrangeSelection): ArrangeEditorQuery<boolean> =>
  (editor) => {
    const matches = selectionPredicate(selection)
    for (let i = selection.fromTrackIndex; i < selection.toTrackIndex; i++) {
      if (editor.getEvents(i).some(matches)) {
        return true
      }
    }
    return false
  }

export const getEventsClipboardData =
  (
    selection: ArrangeSelection,
  ): ArrangeEditorQuery<ArrangeEventsClipboardData> =>
  (editor) => {
    const events = collectSelection(selection, (event) => ({
      ...event,
      tick: event.tick - selection.fromTick,
    }))(editor)
    return {
      type: "arrange_events",
      events,
      selectedTrackIndex: selection.fromTrackIndex,
    }
  }
