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

export const getEventsInSelection =
  (
    selection: ArrangeSelection,
  ): ArrangeEditorQuery<Record<number, TrackEvent[]>> =>
  (editor) => {
    const matches = selectionPredicate(selection)
    const result: Record<number, TrackEvent[]> = {}
    for (let i = selection.fromTrackIndex; i < selection.toTrackIndex; i++) {
      result[i] = editor.getEvents(i).filter(matches)
    }
    return result
  }

export const getEventIdsInSelection =
  (selection: ArrangeSelection): ArrangeEditorQuery<Record<number, number[]>> =>
  (editor) => {
    const events = getEventsInSelection(selection)(editor)
    const ids: Record<number, number[]> = {}
    for (let i = selection.fromTrackIndex; i < selection.toTrackIndex; i++) {
      ids[i] = events[i].map((e) => e.id)
    }
    return ids
  }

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
    const eventsByTrackIndex = getEventsInSelection(selection)(editor)
    const events: { [trackIndex: number]: TrackEvent[] } = {}
    for (const trackIndexStr in eventsByTrackIndex) {
      const trackIndex = parseInt(trackIndexStr, 10)
      events[trackIndex] = eventsByTrackIndex[trackIndex].map((e) => ({
        ...e,
        tick: e.tick - selection.fromTick,
      }))
    }
    return {
      type: "arrange_events",
      events,
      selectedTrackIndex: selection.fromTrackIndex,
    }
  }
