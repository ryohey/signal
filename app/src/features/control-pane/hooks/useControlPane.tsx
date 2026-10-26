import { atom } from "jotai"
import { atomWithStorage } from "jotai/utils"
import { focusAtom } from "jotai-optics"
import { atomSlice, useAtomSlice } from "jotai-slice"
import { historyAtom } from "../../../hooks/historyAtom"
import { type ControlMode, defaultControlModes } from "../entities/ControlMode"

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
  controlPencilMode: atom<"pencil" | "line" | "curve">("pencil"),
  controlCurveType: atom<"linear" | "easeIn" | "easeOut">("easeIn"),
  // the value dialog edits the selected events; null while it is closed
  valueDialog: atom<{ initialValue: number } | null>(null),
}

export const controlPaneSlice = atomSlice({ state })

export const useControlPane = () => useAtomSlice(controlPaneSlice)
