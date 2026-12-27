import type { TempoEditor } from "@signal-app/tempo-editor"
import { atom, type Store } from "jotai"
import { atomWithStorage, createJSONStorage } from "jotai/utils"
import { atomSlice, useAtomSlice } from "jotai-slice"
import { createContext, use } from "react"
import { historyAtom } from "../../../hooks/historyAtom"
import { BeatsProvider } from "../../../hooks/useBeats"
import { useIsCompact } from "../../../hooks/useIsCompact"
import { QuantizerProvider } from "../../../hooks/useQuantizer"
import { TickScrollProvider } from "../../../hooks/useTickScroll"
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
  const { tickScrollScope, quantizerScope, beatsScope } = use(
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

export function useTempoEditorService() {
  return use(TempoEditorContext)
}

type TempoEditorMouseMode = "pencil" | "selection"
type CompactTool = TempoEditorMouseMode | "hand"

// atomWithStorage follows changes made in other browser tabs. Without subscribe,
// choosing a tool in one browser tab does not switch the tool in another.
const { subscribe: _, ...mouseModeStorage } =
  createJSONStorage<TempoEditorMouseMode>()

const mouseModeAtom = atomWithStorage<TempoEditorMouseMode>(
  "tempoEditorMouseMode",
  "pencil",
  mouseModeStorage,
  { getOnInit: true },
)

const state = {
  selection: historyAtom(atom<TempoSelection | null>(null)),
  selectedEventIds: historyAtom(atom<readonly number[]>([])),
  mouseMode: mouseModeAtom,
  // the tool of the phone layout, see useTempoTool
  compactTool: atom<CompactTool>("hand"),
}

const tempoEditorSlice = atomSlice({
  state,
  actions: {
    chooseCompactTool: atom(null, (_get, set, tool: CompactTool) => {
      set(state.compactTool, tool)
      set(state.selection, null)
      set(state.selectedEventIds, [])
    }),
    resetSelection: atom(null, (_get, set) => {
      set(state.selection, null)
      set(state.selectedEventIds, [])
    }),
  },
})

export const useTempoEditor = () => useAtomSlice(tempoEditorSlice)

/** The tool in use. The phone layout has its own choice. */
export const useTempoTool = (): CompactTool => {
  const { mouseMode, compactTool } = useTempoEditor()
  return useIsCompact() ? compactTool : mouseMode
}
