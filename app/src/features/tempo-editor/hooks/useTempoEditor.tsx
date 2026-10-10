import type { TempoEditor } from "@signal-app/tempo-editor"
import { atom } from "jotai"
import type { Store } from "jotai/vanilla/store"
import { atomSlice, useAtomSlice } from "jotai-slice"
import { createContext, useContext } from "react"
import { historyAtom } from "../../../hooks/historyAtom"
import { BeatsProvider } from "../../../hooks/useBeats"
import { QuantizerProvider } from "../../../hooks/useQuantizer"
import { TickScrollProvider, useTickScroll } from "../../../hooks/useTickScroll"
import type { TempoSelection } from "../entities/TempoSelection"

type TempoEditorStore = {
  quantizerScope: Store
  tickScrollScope: Store
  beatsScope: Store
}

// biome-ignore lint/style/noNonNullAssertion: we assume the provider is always used
export const TempoEditorStoreContext = createContext<TempoEditorStore>(null!)
// biome-ignore lint/style/noNonNullAssertion: we assume the provider is always used
export const TempoEditorContext = createContext<TempoEditor>(null!)

export function TempoEditorScope({ children }: { children: React.ReactNode }) {
  const { tickScrollScope, quantizerScope, beatsScope } = useContext(
    TempoEditorStoreContext,
  )

  return (
    <TickScrollProvider scope={tickScrollScope} minScaleX={0.15} maxScaleX={15}>
      <QuantizerProvider scope={quantizerScope} quantize={4}>
        <BeatsProvider scope={beatsScope}>{children}</BeatsProvider>
      </QuantizerProvider>
    </TickScrollProvider>
  )
}

export function useTempoTickScroll() {
  const { tickScrollScope } = useContext(TempoEditorStoreContext)
  return useTickScroll(tickScrollScope)
}

export function useTempoEditorService() {
  return useContext(TempoEditorContext)
}

const state = {
  selection: historyAtom(atom<TempoSelection | null>(null)),
  selectedEventIds: historyAtom(atom<readonly number[]>([])),
  mouseMode: atom<"pencil" | "selection">("pencil"),
}

const tempoEditorSlice = atomSlice({
  state,
  actions: {
    resetSelection: atom(null, (_get, set) => {
      set(state.selection, null)
      set(state.selectedEventIds, [])
    }),
  },
})

export const useTempoEditor = () => useAtomSlice(tempoEditorSlice)
