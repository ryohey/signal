import {
  type Song,
  type TrackId,
  type TrackRemovedEvent,
  UNASSIGNED_TRACK_ID,
} from "@signal-app/core"
import { atom, type Store, useStore } from "jotai"
import { atomWithStorage, createJSONStorage } from "jotai/utils"
import { atomSlice, useAtomSlice } from "jotai-slice"
import { createContext, use, useEffect } from "react"
import type { KeySignature } from "../../../entities/scale/KeySignature"
import { addedSet, deletedSet } from "../../../helpers/set"
import { historyAtom } from "../../../hooks/historyAtom"
import { BeatsProvider } from "../../../hooks/useBeats"
import { QuantizerProvider, useQuantizer } from "../../../hooks/useQuantizer"
import { useSongSelector } from "../../../hooks/useSongSelector"
import {
  TickScrollProvider,
  tickScrollSlice,
} from "../../../hooks/useTickScroll"
import { songStore } from "../../../services/services"
import type { Selection } from "../entities/Selection"
import { EventViewProvider } from "./useEventView"

type PianoRollStore = {
  quantizerScope: Store
  tickScrollScope: Store
  beatsScope: Store
}

// biome-ignore lint/style/noNonNullAssertion: we ensure the context is provided in PianoRollProvider
export const PianoRollStoreContext = createContext<PianoRollStore>(null!)

export function PianoRollScope({ children }: { children: React.ReactNode }) {
  const { quantizerScope, tickScrollScope, beatsScope } = use(
    PianoRollStoreContext,
  )
  return (
    <TickScrollProvider scope={tickScrollScope} minScaleX={0.15} maxScaleX={15}>
      <EventViewProvider>
        <QuantizerProvider scope={quantizerScope} quantize={8}>
          <BeatsProvider scope={beatsScope}>{children}</BeatsProvider>
        </QuantizerProvider>
      </EventViewProvider>
    </TickScrollProvider>
  )
}

export const usePianoRoll = (store?: Store) =>
  useAtomSlice(pianoRollSlice, store === undefined ? undefined : { store })

export function usePianoRollSelectedTrackIndex() {
  const { selectedTrackId } = usePianoRoll()
  return useSongSelector((song) => song.trackIds.indexOf(selectedTrackId))
}

export function useSetPianoRollSelectedTrackIndex() {
  const { setSelectedTrackId } = usePianoRoll()
  return (index: number) => {
    const trackId = songStore.song.tracks[index]?.id
    if (trackId !== undefined) {
      setSelectedTrackId(trackId)
    }
  }
}

export function usePianoRollGhostTrackIds() {
  const trackIds = useSongSelector((song) => song.trackIds)
  const { notGhostTrackIds, selectedTrackId } = usePianoRoll()
  return trackIds.filter(
    (id) => !notGhostTrackIds.has(id) && id !== selectedTrackId,
  )
}

export function usePianoRollQuantizer() {
  const { quantizerScope } = use(PianoRollStoreContext)
  return useQuantizer(quantizerScope)
}

type PianoRollMouseMode = "pencil" | "selection"

// atomWithStorage follows changes made in other browser tabs. Without subscribe,
// choosing a tool in one browser tab does not switch the tool in another.
const { subscribe: _, ...mouseModeStorage } =
  createJSONStorage<PianoRollMouseMode>()

const mouseModeAtom = atomWithStorage<PianoRollMouseMode>(
  "pianoRollMouseMode",
  "pencil",
  mouseModeStorage,
  { getOnInit: true },
)

const state = {
  mouseMode: mouseModeAtom,
  selectedTrackId: historyAtom(atom<TrackId>(UNASSIGNED_TRACK_ID)),
  selection: historyAtom(atom<Selection | null>(null)),
  selectedNoteIds: historyAtom(atom<readonly number[]>([])),
  lastNoteDuration: atom<number | null>(null),
  notGhostTrackIds: atom<ReadonlySet<TrackId>>(new Set<TrackId>()),
  newNoteVelocity: atom(100),
  keySignature: atom<KeySignature | null>(null),
  openTransposeDialog: atom(false),
  openHumanizeDialog: atom(false),
  previewingNoteNumbers: atom<ReadonlySet<number>>(new Set<number>()),
  // the pane that has DOM focus; only this pane keeps a selection
  activePane: atom<"notes" | "control" | null>(null),
}

export const pianoRollSlice = atomSlice({
  state,
  actions: {
    resetSelection: atom(null, (_get, set) => {
      set(state.selection, null)
      set(state.selectedNoteIds, [])
    }),
    addPreviewingNoteNumbers: atom(null, (_get, set, noteNumber: number) =>
      set(state.previewingNoteNumbers, addedSet(noteNumber)),
    ),
    removePreviewingNoteNumbers: atom(null, (_get, set, noteNumber: number) =>
      set(state.previewingNoteNumbers, deletedSet(noteNumber)),
    ),
    getSelection: atom(null, (get) => get(state.selection)),
    getSelectedNoteIds: atom(null, (get) => get(state.selectedNoteIds)),
    toggleTool: atom(null, (_get, set) =>
      set(state.mouseMode, (prev) =>
        prev === "pencil" ? "selection" : "pencil",
      ),
    ),
    // select the neighboring track when the selected track is removed
    selectNeighborOfRemovedTrack: atom(
      null,
      (get, set, { trackId, index }: TrackRemovedEvent) => {
        if (get(state.selectedTrackId) !== trackId) {
          return
        }
        const { tracks } = songStore.song
        const neighbor = tracks[Math.min(index, tracks.length - 1)]
        if (neighbor !== undefined) {
          set(state.selectedTrackId, neighbor.id)
        }
      },
    ),
    // forget the ghost track setting of a removed track
    removeNotGhostTrackId: atom(null, (_get, set, trackId: TrackId) =>
      set(state.notGhostTrackIds, deletedSet(trackId)),
    ),
    // select the first non-conductor track and reset the view state for a newly loaded song.
    // Call it through the tick scroll scope so that it also resets the piano roll's scroll position.
    resetForLoadedSong: atom(null, (_get, set, song: Song) => {
      set(tickScrollSlice.actions.setScrollLeftInPixels, 0)
      set(state.notGhostTrackIds, new Set())
      set(state.selection, null)
      set(state.selectedNoteIds, [])
      set(
        state.selectedTrackId,
        song.tracks.find((t) => !t.isConductorTrack)?.id ?? UNASSIGNED_TRACK_ID,
      )
    }),
  },
})

// reset selection when the control pane takes focus,
// so that only one pane has a selection at a time
export function useResetSelectionOnControlPaneActive() {
  const store = useStore()

  useEffect(
    () =>
      store.sub(state.activePane, () => {
        if (store.get(state.activePane) === "control") {
          store.set(pianoRollSlice.actions.resetSelection)
        }
      }),
    [store],
  )
}

// reset selection when the selected track changes
export function useResetSelectionOnTrackChange() {
  const store = useStore()

  useEffect(
    () =>
      store.sub(state.selectedTrackId, () =>
        store.set(pianoRollSlice.actions.resetSelection),
      ),
    [store],
  )
}

// reset selection when the mouse mode changes
export function useResetSelectionOnToolChange() {
  const store = useStore()

  useEffect(
    () =>
      store.sub(state.mouseMode, () =>
        store.set(pianoRollSlice.actions.resetSelection),
      ),
    [store],
  )
}
