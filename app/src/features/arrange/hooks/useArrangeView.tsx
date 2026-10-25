import type { ArrangeSelection } from "@signal-app/arrange-editor"
import { atom, useAtom, useStore } from "jotai"
import type { Store } from "jotai/vanilla/store"
import { atomEffect } from "jotai-effect"
import { atomSlice, useAtomSlice } from "jotai-slice"
import { createContext, use } from "react"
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
} from "../../../hooks/useTickScroll"
import { songStore } from "../../../services/services"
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

  useAtom(clampSelectedTrackOnTrackRemovedEffectAtom, { store })
  useAtom(resetSelectionOnSongLoadedEffectAtom, { store })

  // should match the order in ArrangeViewScope
  const tickScrollScope = createTickScrollScope(store)
  const quantizerScope = createQuantizerScope(tickScrollScope)
  const beatsScope = createBeatsScope(quantizerScope)
  const arrangeViewStore = {
    quantizerScope,
    tickScrollScope,
    beatsScope,
  }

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
  openTransposeDialog: atom(false),
  openVelocityDialog: atom(false),
}

const arrangeViewSlice = atomSlice({
  state,
  actions: {
    resetSelection: atom(null, (_get, set) => {
      set(state.selection, null)
    }),
  },
})

const resetSelectionOnSongLoadedEffectAtom = atomEffect((_get, set) =>
  songStore.subscribeSongLoaded(() => {
    set(state.selection, null)
  }),
)

// keep the selected track index within the track list when a track is removed
const clampSelectedTrackOnTrackRemovedEffectAtom = atomEffect((get, set) =>
  songStore.subscribeTrackRemoved(() => {
    const lastTrackIndex = songStore.song.tracks.length - 1
    if (get.peek(state.selectedTrackIndex) > lastTrackIndex) {
      set(state.selectedTrackIndex, lastTrackIndex)
    }
  }),
)
