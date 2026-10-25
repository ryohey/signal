import { atom } from "jotai"
import { atomWithStorage } from "jotai/utils"
import { focusAtom } from "jotai-optics"
import { atomSlice, useAtomSlice } from "jotai-slice"
import { useEffect } from "react"
import { historyAtom } from "../../../hooks/historyAtom"
import { songStore } from "../../../services/services"
import { usePianoRoll } from "../../piano-roll/hooks/usePianoRoll"
import { type ControlMode, defaultControlModes } from "../entities/ControlMode"
import type { ControlSelection } from "../entities/ControlSelection"

const storageAtom = atomWithStorage<{ controlModes: ControlMode[] }>(
  "ControlStore",
  {
    controlModes: defaultControlModes,
  },
)

const state = {
  controlMode: atom<ControlMode>({ type: "velocity" }),
  controlModes: historyAtom(
    focusAtom(storageAtom, (optic) => optic.prop("controlModes")),
  ),
  selection: historyAtom(atom<ControlSelection | null>(null)),
  selectedEventIds: historyAtom(atom<number[]>([])),
  controlPencilMode: atom<"pencil" | "line" | "curve">("pencil"),
  controlCurveType: atom<"linear" | "easeIn" | "easeOut">("easeIn"),
  // the value dialog edits the selected events; null while it is closed
  valueDialog: atom<{ initialValue: number } | null>(null),
}

const controlPaneSlice = atomSlice({
  state,
  actions: {
    resetSelection: atom(null, (_get, set) => {
      set(state.selection, null)
      set(state.selectedEventIds, [])
    }),
  },
})

export const useControlPane = () => useAtomSlice(controlPaneSlice)

export function ControlPaneProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const { resetSelection } = useControlPane()
  const { selectedTrackId } = usePianoRoll()

  // event ids are per track, so a selection must not outlive its track
  useEffect(() => {
    void selectedTrackId
    resetSelection()
  }, [selectedTrackId, resetSelection])

  useEffect(
    () => songStore.subscribeSongLoaded(() => resetSelection()),
    [resetSelection],
  )

  return <>{children}</>
}
