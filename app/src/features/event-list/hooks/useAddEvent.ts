import type { NewEventKind } from "@signal-app/event-list-editor"
import { useCallback, useState } from "react"
import { useHistory } from "../../../hooks/useHistory"
import { usePlayer } from "../../../hooks/usePlayer"
import { useQuantizer } from "../../../hooks/useQuantizer"
import { useSongSelector } from "../../../hooks/useSongSelector"
import { useIsRhythmTrack } from "../../piano-roll/hooks/useIsRhythmTrack"
import { usePianoRoll } from "../../piano-roll/hooks/usePianoRoll"
import { useEventListEditor } from "./useEventListEditor"

export type EventListColumn = "tick" | "number" | "value"

type NewEventFocus = {
  id: number
  // the cell to type into next
  focus: EventListColumn
}

const FOCUS: Record<NewEventKind, EventListColumn> = {
  note: "number",
  controller: "number",
  programChange: "value",
  pitchBend: "value",
  setTempo: "value",
}

export function useAddEvent() {
  const editor = useEventListEditor()
  const { pushHistory } = useHistory()
  const { getPosition } = usePlayer()
  const { newNoteVelocity, lastNoteDuration, resetSelection } = usePianoRoll()
  const { quantizeUnit } = useQuantizer()
  const timebase = useSongSelector((song) => song.timebase)
  const isRhythmTrack = useIsRhythmTrack()
  const [newEvent, setNewEvent] = useState<NewEventFocus | null>(null)

  const add = (focus: EventListColumn, run: () => number | undefined) => {
    pushHistory()
    const id = run()
    if (id !== undefined) {
      // While notes are selected, the list would not show the new event
      resetSelection()
      setNewEvent({ id, focus })
    }
  }

  return {
    // The added event whose row has not taken the focus yet
    newEvent,
    clearNewEvent: useCallback(() => setNewEvent(null), []),

    // Adds at the tick of the given event, or at the playhead
    addEvent: (kind: NewEventKind, atEventId: number | null) => {
      const tick =
        editor.items.find((item) => item.id === atEventId)?.tick ??
        Math.floor(getPosition())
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
  }
}
