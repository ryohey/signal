import {
  isEventOverlapRange,
  isNoteEvent,
  isProgramChangeEvent,
  type TrackEvent,
} from "@signal-app/core"
import { atom, useAtomValue, useSetAtom } from "jotai"
import { selectAtom } from "jotai/utils"
import { useEffect } from "react"
import { useTrackInstance } from "../../../hooks/internal/useTrackInstance"
import { tickScrollSlice } from "../../../hooks/useTickScroll"
import { usePianoRoll } from "./usePianoRoll"

// create shared cache for events in the piano roll
export function EventViewProvider({ children }: { children: React.ReactNode }) {
  const { selectedTrackId } = usePianoRoll()
  const setEvents = useSetAtom(eventsAtom)
  const track = useTrackInstance(selectedTrackId)

  useEffect(() => {
    const update = () => setEvents([...(track?.events ?? [])])
    update()
    return track?.onEventsChanged.subscribe(update) ?? (() => {})
  }, [track, setEvents])

  return children
}

export function useProgramChangeEvents() {
  return useAtomValue(programChangeEventsAtom)
}

export function useNoteEvents() {
  return useAtomValue(noteEventsAtom)
}

// atom
const eventsAtom = atom<readonly TrackEvent[]>([])
const windowedEventsAtom = atom((get) => {
  const events = get(eventsAtom)
  const range = get(tickScrollSlice.state.tickRange)
  return events.filter(isEventOverlapRange(range))
})
const programChangeEventsAtom = atom((get) =>
  get(windowedEventsAtom).filter(isProgramChangeEvent),
)
// Scrolling can change the range without changing the visible notes. Keep
// their identity so webgl-react can reuse the uploaded geometry.
const noteEventsAtom = selectAtom(
  windowedEventsAtom,
  (events) => events.filter(isNoteEvent),
  (a, b) => a.length === b.length && a.every((event, i) => event === b[i]),
)
