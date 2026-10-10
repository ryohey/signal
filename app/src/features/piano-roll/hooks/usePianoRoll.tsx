import { type TrackId, UNASSIGNED_TRACK_ID } from "@signal-app/core"
import { atom } from "jotai"
import type { Store } from "jotai/vanilla/store"
import { atomEffect } from "jotai-effect"
import { atomSlice, useAtomSlice } from "jotai-slice"
import { createContext, useContext } from "react"
import type { KeySignature } from "../../../entities/scale/KeySignature"
import { addedSet, deletedSet } from "../../../helpers/set"
import { historyAtom } from "../../../hooks/historyAtom"
import { BeatsProvider } from "../../../hooks/useBeats"
import { QuantizerProvider, useQuantizer } from "../../../hooks/useQuantizer"
import { useSong } from "../../../hooks/useSong"
import { useStores } from "../../../hooks/useStores"
import { TickScrollProvider, useTickScroll } from "../../../hooks/useTickScroll"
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
  const { quantizerScope, tickScrollScope, beatsScope } = useContext(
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

export const usePianoRoll = () => useAtomSlice(pianoRollSlice)

export function usePianoRollSelectedTrackIndex() {
  const { tracks } = useSong()
  const { selectedTrackId } = usePianoRoll()
  return tracks.findIndex((t) => t.id === selectedTrackId)
}

export function useSetPianoRollSelectedTrackIndex() {
  const { songStore } = useStores()
  const { setSelectedTrackId } = usePianoRoll()
  return (index: number) => {
    const trackId = songStore.song.tracks[index]?.id
    if (trackId !== undefined) {
      setSelectedTrackId(trackId)
    }
  }
}

export function usePianoRollGhostTrackIds() {
  const { tracks } = useSong()
  const { notGhostTrackIds, selectedTrackId } = usePianoRoll()
  return tracks
    .map((track) => track.id)
    .filter((id) => !notGhostTrackIds.has(id) && id !== selectedTrackId)
}

export function usePianoRollTickScroll() {
  const { tickScrollScope } = useContext(PianoRollStoreContext)
  return useTickScroll(tickScrollScope)
}

export function usePianoRollQuantizer() {
  const { quantizerScope } = useContext(PianoRollStoreContext)
  return useQuantizer(quantizerScope)
}

const state = {
  mouseMode: atom<"pencil" | "selection">("pencil"),
  selectedTrackId: historyAtom(atom<TrackId>(UNASSIGNED_TRACK_ID)),
  selection: historyAtom(atom<Selection | null>(null)),
  selectedNoteIds: historyAtom(atom<readonly number[]>([])),
  lastNoteDuration: atom<number | null>(null),
  notGhostTrackIds: atom<ReadonlySet<TrackId>>(new Set<TrackId>()),
  newNoteVelocity: atom<number>(100),
  keySignature: atom<KeySignature | null>(null),
  openTransposeDialog: atom<boolean>(false),
  previewingNoteNumbers: atom<ReadonlySet<number>>(new Set<number>()),
  activePane: atom<"notes" | "control" | null>(null),
}

const pianoRollSlice = atomSlice({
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
  },
})

// effects

// reset selection when change track or mouse mode
export const resetSelectionEffectAtom = atomEffect((get, set) => {
  // observe change track or mouse mode
  get(state.selectedTrackId)
  get(state.mouseMode)

  set(state.selection, null)
  set(state.selectedNoteIds, [])
})
