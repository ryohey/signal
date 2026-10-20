import { Song } from "@signal-app/core"
import { atom, type Getter, type Setter, useAtomValue, useSetAtom } from "jotai"
import { songStore } from "../services/services"
import {
  type HistoryAtomsSnapshot,
  restoreHistoryAtoms,
  snapshotHistoryAtoms,
} from "./historyAtom"

type HistorySnapshot = {
  song: ReturnType<Song["serialize"]>
  atoms: HistoryAtomsSnapshot
}

export function useHistory() {
  "use no memo"
  return {
    get hasUndo() {
      return useAtomValue(hasUndoAtom)
    },
    get hasRedo() {
      return useAtomValue(hasRedoAtom)
    },
    pushHistory: useSetAtom(pushHistoryAtom),
    undo: useSetAtom(undoAtom),
    redo: useSetAtom(redoAtom),
    clear: useSetAtom(clearHistoryAtom),
  }
}

// Snapshots the song plus every atom registered via `historyAtom`, so a
// feature joins history by wrapping its atoms, not by being listed here.
const snapshot = (get: Getter): HistorySnapshot => ({
  song: songStore.serialize(),
  atoms: snapshotHistoryAtoms(get),
})

const restore = (set: Setter, snapshot: HistorySnapshot) => {
  songStore.song = Song.deserialize(snapshot.song)
  restoreHistoryAtoms(set, snapshot.atoms)
}

// atoms
const undoHistoryAtom = atom<readonly HistorySnapshot[]>([])
const redoHistoryAtom = atom<readonly HistorySnapshot[]>([])

// derived atoms
const hasUndoAtom = atom((get) => get(undoHistoryAtom).length > 0)
const hasRedoAtom = atom((get) => get(redoHistoryAtom).length > 0)

// actions
const pushHistoryAtom = atom(null, (get, set) => {
  set(undoHistoryAtom, (prev) => [...prev, snapshot(get)])
  set(redoHistoryAtom, [])
})
const undoAtom = atom(null, (get, set) => {
  const undoHistory = [...get(undoHistoryAtom)]
  const state = undoHistory.pop()
  if (state) {
    set(undoHistoryAtom, undoHistory)
    set(redoHistoryAtom, (prev) => [...prev, snapshot(get)])
    restore(set, state)
  }
})
const redoAtom = atom(null, (get, set) => {
  const redoHistory = [...get(redoHistoryAtom)]
  const state = redoHistory.pop()
  if (state) {
    set(redoHistoryAtom, redoHistory)
    set(undoHistoryAtom, (prev) => [...prev, snapshot(get)])
    restore(set, state)
  }
})
const clearHistoryAtom = atom(null, (_get, set) => {
  set(undoHistoryAtom, [])
  set(redoHistoryAtom, [])
})
