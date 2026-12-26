import {
  EventListClipboardDataSchema,
  type NewEventKind,
} from "@signal-app/event-list-editor"
import { useCallback, useState } from "react"
import { useHistory } from "../../../hooks/useHistory"
import { usePlayer } from "../../../hooks/usePlayer"
import { useQuantizer } from "../../../hooks/useQuantizer"
import { useSongSelector } from "../../../hooks/useSongSelector"
import {
  readClipboardData,
  writeClipboardData,
} from "../../../services/Clipboard"
import { useIsRhythmTrack } from "../../piano-roll/hooks/useIsRhythmTrack"
import { usePianoRoll } from "../../piano-roll/hooks/usePianoRoll"
import { useEventListEditor } from "./useEventListEditor"

export type EventListColumn = "tick" | "number" | "value"

type NewEvent = {
  id: number
  // the cell to type into next
  focus: EventListColumn | null
}

const FOCUS: Record<NewEventKind, EventListColumn> = {
  note: "number",
  controller: "number",
  programChange: "value",
  pitchBend: "value",
  setTempo: "value",
}

export function useEventListActions({
  select,
  focusList,
}: {
  select: (ids: readonly number[]) => void
  // Makes the keys work on the selected rows
  focusList: () => void
}) {
  const editor = useEventListEditor()
  const { pushHistory } = useHistory()
  const { getPosition } = usePlayer()
  const { newNoteVelocity, lastNoteDuration, resetSelection } = usePianoRoll()
  const { quantizeUnit } = useQuantizer()
  const timebase = useSongSelector((song) => song.timebase)
  const isRhythmTrack = useIsRhythmTrack()
  const [revealedEvent, setRevealedEvent] = useState<NewEvent | null>(null)

  // Types into a cell of a single new event, or else selects the new events
  const add = (
    column: EventListColumn | null,
    run: () => readonly number[],
  ) => {
    pushHistory()
    const ids = run()
    if (ids.length === 0) {
      return
    }
    // While notes are selected, the list would not show the new events
    resetSelection()
    const focus = ids.length === 1 ? column : null
    if (focus === null) {
      select(ids)
      focusList()
    }
    setRevealedEvent({ id: ids[0], focus })
  }

  const getTickOrPosition = (eventId: number | null) =>
    editor.items.find((item) => item.id === eventId)?.tick ??
    Math.floor(getPosition())

  const copyEvents = (ids: readonly number[]) => {
    const data = editor.getClipboardData(ids)
    if (data !== null) {
      writeClipboardData(data)
    }
  }

  return {
    // The event to scroll to, whose cell may have to take the focus
    revealedEvent,
    clearRevealedEvent: useCallback(() => setRevealedEvent(null), []),

    // Adds at the tick of the given event, or at the playhead
    addEvent: (kind: NewEventKind, atEventId: number | null) => {
      const tick = getTickOrPosition(atEventId)
      add(FOCUS[kind], () => {
        const id = editor.insertEvent(kind, tick, {
          velocity: newNoteVelocity,
          duration: isRhythmTrack
            ? timebase / 8
            : (lastNoteDuration ?? quantizeUnit),
        })
        return id === undefined ? [] : [id]
      })
    },

    // The copy is on the same tick, so the tick is what to change next
    duplicateEvents: (ids: readonly number[]) => {
      if (editor.getCopyableIds(ids).length > 0) {
        add("tick", () => editor.duplicateEvents(ids))
      }
    },

    copyEvents,

    // Selects the next event, or the previous one at the end of the list
    removeEvents: (ids: readonly number[]) => {
      if (ids.length === 0) {
        return
      }
      const before = editor.items.map((item) => item.id)
      const last = Math.max(...ids.map((id) => before.indexOf(id)))

      pushHistory()
      editor.removeEvents(ids)

      // The lyric of a removed note is gone too
      const left = new Set(editor.items.map((item) => item.id))
      const isLeft = (id: number) => left.has(id)
      const neighbor =
        before.slice(last + 1).find(isLeft) ??
        before.slice(0, last).findLast(isLeft)
      select(neighbor === undefined ? [] : [neighbor])
      if (neighbor !== undefined) {
        setRevealedEvent({ id: neighbor, focus: null })
      }
    },

    // Leaves nothing selected, so that a paste goes to the playhead
    cutEvents: (ids: readonly number[]) => {
      const copyableIds = editor.getCopyableIds(ids)
      if (copyableIds.length > 0) {
        copyEvents(copyableIds)
        pushHistory()
        editor.removeEvents(copyableIds)
        select([])
      }
    },

    // Pastes at the tick of the given event, or at the playhead
    pasteEvents: async (atEventId: number | null) => {
      const tick = getTickOrPosition(atEventId)
      const { data } = EventListClipboardDataSchema.safeParse(
        await readClipboardData(),
      )
      if (data !== undefined) {
        add(null, () => editor.pasteEvents(data, tick))
      }
    },
  }
}
