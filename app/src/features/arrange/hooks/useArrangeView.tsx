import type { ArrangeSelection } from "@signal-app/arrange-editor"
import { atom, useStore } from "jotai"
import type { Store } from "jotai/vanilla/store"
import { atomSlice, useAtomSlice } from "jotai-slice"
import { createContext, useContext } from "react"
import { historyAtom } from "../../../hooks/historyAtom"
import { BeatsProvider, createBeatsScope } from "../../../hooks/useBeats"
import {
  createQuantizerScope,
  QuantizerProvider,
} from "../../../hooks/useQuantizer"
import { useSong } from "../../../hooks/useSong"
import {
  createTickScrollScope,
  TickScrollProvider,
  useTickScroll,
} from "../../../hooks/useTickScroll"
import {
  createTrackScrollScope,
  TrackScrollProvider,
  useTrackScroll,
} from "./useTrackScroll"

type ArrangeViewStore = {
  quantizerScope: Store
  tickScrollScope: Store
  trackScrollScope: Store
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

  // should match the order in ArrangeViewScope
  const tickScrollScope = createTickScrollScope(store)
  const trackScrollScope = createTrackScrollScope(tickScrollScope)
  const quantizerScope = createQuantizerScope(trackScrollScope)
  const beatsScope = createBeatsScope(quantizerScope)
  const arrangeViewStore = {
    quantizerScope,
    tickScrollScope,
    trackScrollScope,
    beatsScope,
  }

  return (
    <ArrangeViewStoreContext.Provider value={arrangeViewStore}>
      {children}
    </ArrangeViewStoreContext.Provider>
  )
}

export function ArrangeViewScope({ children }: { children: React.ReactNode }) {
  const { tickScrollScope, trackScrollScope, quantizerScope, beatsScope } =
    useContext(ArrangeViewStoreContext)

  return (
    <TickScrollProvider scope={tickScrollScope} minScaleX={0.15} maxScaleX={15}>
      <TrackScrollProvider scope={trackScrollScope}>
        <QuantizerProvider scope={quantizerScope} quantize={1}>
          <BeatsProvider scope={beatsScope}>{children}</BeatsProvider>
        </QuantizerProvider>
      </TrackScrollProvider>
    </TickScrollProvider>
  )
}

export const useArrangeView = () => useAtomSlice(arrangeViewSlice)

export function useArrangeSelectedTrackId() {
  const { tracks } = useSong()
  const { selectedTrackIndex } = useArrangeView()
  return tracks[selectedTrackIndex]?.id
}

export const useArrangeTickScroll = () => {
  const { tickScrollScope } = useContext(ArrangeViewStoreContext)
  return useTickScroll(tickScrollScope)
}

export const useArrangeTrackScroll = () => {
  const { trackScrollScope } = useContext(ArrangeViewStoreContext)
  return useTrackScroll(trackScrollScope)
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
