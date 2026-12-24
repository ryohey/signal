import { atom, type SetStateAction } from "jotai"
import { focusAtom } from "jotai-optics"
import { atomSlice, useAtomSlice } from "jotai-slice"
import { useEffect } from "react"
import { historyAtom } from "../../../hooks/historyAtom"
import { songStore } from "../../../services/services"
import {
  pianoRollSlice,
  usePianoRoll,
} from "../../piano-roll/hooks/usePianoRoll"
import { controlModeKey } from "../entities/ControlMode"
import type { ControlSelection } from "../entities/ControlSelection"
import { controlPaneSlice } from "./useControlPane"

interface ControlSelectionState {
  readonly selection: ControlSelection | null
  readonly selectedEventIds: number[]
}

const emptySelection: ControlSelectionState = {
  selection: null,
  selectedEventIds: [],
}

// Event ids are per track and a selection is per control mode, so each
// track and control mode keeps its own selection. Kept as plain data in one
// atom so that undo restores it.
const selectionsAtom = historyAtom(
  atom<Readonly<Record<string, ControlSelectionState>>>({}),
)

const currentKeyAtom = atom(
  (get) =>
    `${get(pianoRollSlice.state.selectedTrackId)}:${controlModeKey(get(controlPaneSlice.state.controlMode))}`,
)

// the selection of the current track and control mode
const currentSelectionAtom = atom(
  (get) => get(selectionsAtom)[get(currentKeyAtom)] ?? emptySelection,
  (get, set, update: SetStateAction<ControlSelectionState>) => {
    const key = get(currentKeyAtom)
    set(selectionsAtom, (prev) => ({
      ...prev,
      [key]:
        typeof update === "function"
          ? update(prev[key] ?? emptySelection)
          : update,
    }))
  },
)

const controlSelectionSlice = atomSlice({
  state: {
    selection: focusAtom(currentSelectionAtom, (optic) =>
      optic.prop("selection"),
    ),
    selectedEventIds: focusAtom(currentSelectionAtom, (optic) =>
      optic.prop("selectedEventIds"),
    ),
  },
  actions: {
    resetSelection: atom(null, (_get, set) =>
      set(currentSelectionAtom, emptySelection),
    ),
    resetAllSelections: atom(null, (_get, set) => set(selectionsAtom, {})),
  },
})

export const useControlSelection = () => useAtomSlice(controlSelectionSlice)

export function ControlSelectionProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const { resetAllSelections } = useControlSelection()
  const { activePane } = usePianoRoll()

  useEffect(
    () => songStore.subscribeSongLoaded(() => resetAllSelections()),
    [resetAllSelections],
  )

  // only the focused pane keeps a selection, so drop ours when the notes take focus
  useEffect(() => {
    if (activePane === "notes") {
      resetAllSelections()
    }
  }, [activePane, resetAllSelections])

  return <>{children}</>
}
