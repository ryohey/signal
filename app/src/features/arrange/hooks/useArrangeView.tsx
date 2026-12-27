import type { ArrangeSelection } from "@signal-app/arrange-editor"
import type { TrackInsertedEvent, TrackMovedEvent } from "@signal-app/core"
import { atom, type Store, useStore } from "jotai"
import { atomSlice, useAtomSlice } from "jotai-slice"
import { createContext, use, useEffect } from "react"
import { historyAtom } from "../../../hooks/historyAtom"
import { BeatsProvider, createBeatsScope } from "../../../hooks/useBeats"
import {
  createQuantizerScope,
  QuantizerProvider,
} from "../../../hooks/useQuantizer"
import { useSongSelector } from "../../../hooks/useSongSelector"
import {
  createTickScrollScope,
  TickScrollProvider,
  useTickScroll,
} from "../../../hooks/useTickScroll"
import { player, songStore } from "../../../services/services"
import {
  trackIndexAfterInsert,
  trackIndexAfterMove,
  trackRangeAfterInsert,
  trackRangeAfterMove,
} from "../entities/trackIndex"
import { TrackScrollProvider } from "./useTrackScroll"

type ArrangeViewStore = {
  quantizerScope: Store
  tickScrollScope: Store
  beatsScope: Store
}

// biome-ignore lint/style/noNonNullAssertion: we assume the provider is always used
const ArrangeViewStoreContext = createContext<ArrangeViewStore>(null!)

export function ArrangeViewProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const store = useStore()

  const {
    resetSelection,
    clampSelectedTrackIndex,
    followInsertedTrack,
    followMovedTrack,
  } = useArrangeView()

  useEffect(
    () => songStore.subscribeSongLoaded(() => resetSelection()),
    [resetSelection],
  )

  // keep the selected track index within the track list when a track is removed
  useEffect(
    () => songStore.subscribeTrackRemoved(() => clampSelectedTrackIndex()),
    [clampSelectedTrackIndex],
  )

  useEffect(
    () => songStore.subscribeTrackInserted(followInsertedTrack),
    [followInsertedTrack],
  )

  useEffect(
    () => songStore.subscribeTrackMoved(followMovedTrack),
    [followMovedTrack],
  )

  // should match the order in ArrangeViewScope
  const tickScrollScope = createTickScrollScope(store)
  const quantizerScope = createQuantizerScope(tickScrollScope)
  const beatsScope = createBeatsScope(quantizerScope)
  const arrangeViewStore = {
    quantizerScope,
    tickScrollScope,
    beatsScope,
  }

  const { scrollToShowTick } = useTickScroll(tickScrollScope)

  // keep the playhead in sight when the player seeks
  useEffect(
    () => player.onSeek.subscribe(({ tick }) => scrollToShowTick(tick)),
    [scrollToShowTick],
  )

  return (
    <ArrangeViewStoreContext value={arrangeViewStore}>
      {children}
    </ArrangeViewStoreContext>
  )
}

export function ArrangeViewScope({ children }: { children: React.ReactNode }) {
  const { tickScrollScope, quantizerScope, beatsScope } = use(
    ArrangeViewStoreContext,
  )

  return (
    <TickScrollProvider scope={tickScrollScope} minScaleX={0.15} maxScaleX={15}>
      <TrackScrollProvider>
        <QuantizerProvider scope={quantizerScope} quantize={1}>
          <BeatsProvider scope={beatsScope}>{children}</BeatsProvider>
        </QuantizerProvider>
      </TrackScrollProvider>
    </TickScrollProvider>
  )
}

export const useArrangeView = () => useAtomSlice(arrangeViewSlice)

export function useArrangeSelectedTrackId() {
  const { selectedTrackIndex } = useArrangeView()
  return useSongSelector((song) => song.trackIds[selectedTrackIndex])
}

const state = {
  selection: historyAtom(atom<ArrangeSelection | null>(null)),
  selectedTrackIndex: atom(0),
  // the tool of the phone layout
  compactTool: atom<"hand" | "selection">("hand"),
  openTransposeDialog: atom(false),
  openVelocityDialog: atom(false),
  openHumanizeDialog: atom(false),
}

const arrangeViewSlice = atomSlice({
  state,
  actions: {
    resetSelection: atom(null, (_get, set) => {
      set(state.selection, null)
    }),
    chooseCompactTool: atom(null, (_get, set, tool: "hand" | "selection") => {
      set(state.compactTool, tool)
      set(state.selection, null)
    }),
    clampSelectedTrackIndex: atom(null, (get, set) => {
      const lastTrackIndex = songStore.song.tracks.length - 1
      if (get(state.selectedTrackIndex) > lastTrackIndex) {
        set(state.selectedTrackIndex, lastTrackIndex)
      }
    }),
    // keep pointing at the same tracks after a track is inserted
    followInsertedTrack: atom(
      null,
      (_get, set, { index }: TrackInsertedEvent) => {
        set(state.selectedTrackIndex, (prev) =>
          trackIndexAfterInsert(prev, index),
        )
        set(state.selection, (prev) =>
          prev === null ? null : trackRangeAfterInsert(prev, index),
        )
      },
    ),
    // keep pointing at the same tracks after a track is moved
    followMovedTrack: atom(null, (_get, set, { from, to }: TrackMovedEvent) => {
      set(state.selectedTrackIndex, (prev) =>
        trackIndexAfterMove(prev, from, to),
      )
      set(state.selection, (prev) =>
        prev === null ? null : trackRangeAfterMove(prev, from, to),
      )
    }),
  },
})
