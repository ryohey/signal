import { atom } from "jotai"
import { atomWithStorage } from "jotai/utils"
import { atomSlice, useAtomSlice } from "jotai-slice"
import { historyAtom } from "../../../hooks/historyAtom"
import {
  type ControlMode,
  defaultControlModes,
  restoreControlModes,
  storeControlModes,
} from "../entities/ControlMode"

const storageAtom = atomWithStorage(
  "ControlStore",
  storeControlModes(defaultControlModes),
)

const state = {
  controlMode: atom<ControlMode>({ type: "velocity" }),
  controlModes: historyAtom(
    atom(
      (get) => restoreControlModes(get(storageAtom)),
      (_get, set, controlModes: ControlMode[]) =>
        set(storageAtom, storeControlModes(controlModes)),
    ),
  ),
  controlPencilMode: atom<"pencil" | "line" | "curve">("pencil"),
  controlCurveType: atom<"linear" | "easeIn" | "easeOut">("easeIn"),
  // the value dialog edits the selected events; null while it is closed
  valueDialog: atom<{ initialValue: number } | null>(null),
}

export const controlPaneSlice = atomSlice({ state })

export const useControlPane = () => useAtomSlice(controlPaneSlice)
