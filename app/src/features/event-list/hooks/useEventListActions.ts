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

// A cell to type into, or the row as a whole
export type EventListFocus = "tick" | "number" | "value" | "row"

type NewEventFocus = {
  id: number
  focus: EventListFocus
}

const FOCUS: Record<NewEventKind, EventListFocus> = {
  note: "number",
  controller: "number",
  programChange: "value",
  pitchBend: "value",
  setTempo: "value",
}

// focusList is called before the row with the focus goes away, so that the keys
// keep working on the list
export function useEventListActions(focusList: () => void) {
  const editor = useEventListEditor()
  const { pushHistory } = useHistory()
  const { getPosition } = usePlayer()
  const { newNoteVelocity, lastNoteDuration, resetSelection } = usePianoRoll()
  const { quantizeUnit } = useQuantizer()
  const timebase = useSongSelector((song) => song.timebase)
  const isRhythmTrack = useIsRhythmTrack()
  const [newEvent, setNewEvent] = useState<NewEventFocus | null>(null)

  const add = (focus: EventListFocus, run: () => number | undefined) => {
    pushHistory()
    const id = run()
    if (id !== undefined) {
      // While notes are selected, the list would not show the new event
      resetSelection()
      setNewEvent({ id, focus })
    }
  }

  const getTickOrPosition = (eventId: number | null) =>
    editor.items.find((item) => item.id === eventId)?.tick ??
    Math.floor(getPosition())

  const copyEvent = (id: number) => {
    const data = editor.getEventClipboardData(id)
    if (data !== null) {
      writeClipboardData(data)
    }
  }

  const removeEvent = (id: number) => {
    pushHistory()
    focusList()
    editor.removeEvent(id)
  }

  return {
    // The added event whose row has not taken the focus yet
    newEvent,
    clearNewEvent: useCallback(() => setNewEvent(null), []),

    // Adds at the tick of the given event, or at the playhead
    addEvent: (kind: NewEventKind, atEventId: number | null) => {
      const tick = getTickOrPosition(atEventId)
      add(FOCUS[kind], () =>
        editor.insertEvent(kind, tick, {
          velocity: newNoteVelocity,
          duration: isRhythmTrack
            ? timebase / 8
            : (lastNoteDuration ?? quantizeUnit),
        }),
      )
    },

    // The copy is on the same tick, so the tick is what to change next
    duplicateEvent: (id: number) =>
      add("tick", () => editor.duplicateEvent(id)),

    copyEvent,
    removeEvent,

    cutEvent: (id: number) => {
      if (editor.canCopyEvent(id)) {
        copyEvent(id)
        removeEvent(id)
      }
    },

    // Pastes at the tick of the given event, or at the playhead
    pasteEvent: async (atEventId: number | null) => {
      const tick = getTickOrPosition(atEventId)
      const { data } = EventListClipboardDataSchema.safeParse(
        await readClipboardData(),
      )
      if (data !== undefined) {
        add("row", () => editor.pasteEvent(data, tick))
      }
    },
  }
}
