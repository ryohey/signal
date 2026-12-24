import { Song } from "@signal-app/core"
import { atom, type Getter, type Setter, useAtomValue, useSetAtom } from "jotai"
import { isEqual, omit } from "lodash-es"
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
  return {
    pushHistory: useSetAtom(pushHistoryAtom),
    undo: useSetAtom(undoAtom),
    redo: useSetAtom(redoAtom),
    clear: useSetAtom(clearHistoryAtom),
  }
}

export const useHasUndo = () => useAtomValue(hasUndoAtom)

export const useHasRedo = () => useAtomValue(hasRedoAtom)

// Snapshots the song plus every atom registered via `historyAtom`, so a
// feature joins history by wrapping its atoms, not by being listed here.
const snapshot = (get: Getter): HistorySnapshot => ({
  song: songStore.serialize(),
  atoms: snapshotHistoryAtoms(get),
})

const restore = (set: Setter, snapshot: HistorySnapshot) => {
  const { fileHandle, filepath, cloudSongId, cloudSongDataId } = songStore.song
  const song = Song.deserialize(snapshot.song)
  // Undo changes the content of the song, not where it is saved
  song.fileHandle = fileHandle
  song.filepath = filepath
  song.cloudSongId = cloudSongId
  song.cloudSongDataId = cloudSongDataId
  songStore.song = song
  restoreHistoryAtoms(set, snapshot.atoms)
}

const isSameContent = (
  a: HistorySnapshot["song"],
  b: HistorySnapshot["song"],
): boolean => {
  const attributes = ["isSaved", "filepath"] as const
  return isEqual(omit(a, attributes), omit(b, attributes))
}

// Only the state saved last is the saved one. Snapshots taken before that
// save differ from what is saved now.
const markAsUnsaved = (
  snapshots: readonly HistorySnapshot[],
): readonly HistorySnapshot[] =>
  snapshots.map((s) =>
    s.song.isSaved ? { ...s, song: { ...s.song, isSaved: false } } : s,
  )

// atoms
const undoHistoryAtom = atom<readonly HistorySnapshot[]>([])
const redoHistoryAtom = atom<readonly HistorySnapshot[]>([])

// derived atoms
const hasUndoAtom = atom((get) => get(undoHistoryAtom).length > 0)
const hasRedoAtom = atom((get) => get(redoHistoryAtom).length > 0)

// Snapshot of the last pushHistory, until the song changes
const pendingAtom = atom<{
  snapshot: HistorySnapshot
  unsubscribe: () => void
} | null>(null)

// actions
const setPendingAtom = atom(null, (get, set, next: HistorySnapshot | null) => {
  get(pendingAtom)?.unsubscribe()
  set(
    pendingAtom,
    next && {
      snapshot: next,
      unsubscribe: songStore.song.onContentChanged.subscribe(() =>
        set(commitPendingAtom),
      ),
    },
  )
})
const commitPendingAtom = atom(null, (get, set) => {
  const snapshot = get(pendingAtom)?.snapshot
  if (
    snapshot === undefined ||
    isSameContent(snapshot.song, songStore.serialize())
  ) {
    return
  }
  set(setPendingAtom, null)
  set(undoHistoryAtom, (prev) => [
    ...(snapshot.song.isSaved ? markAsUnsaved(prev) : prev),
    snapshot,
  ])
  set(redoHistoryAtom, [])
})
// Clears the saved mark of every step when the current state is the saved one.
// Called whenever the current state is about to become a step itself.
const settleSavedStateAtom = atom(null, (_get, set) => {
  if (songStore.song.isSaved) {
    set(undoHistoryAtom, markAsUnsaved)
    set(redoHistoryAtom, markAsUnsaved)
  }
})
// Call before changing the song. It becomes a step for undo, and drops what
// could be redone, only when the song really changes afterwards. So a click
// that might turn into a drag can call it right away.
const pushHistoryAtom = atom(null, (get, set) => {
  set(setPendingAtom, snapshot(get))
})
const undoAtom = atom(null, (get, set) => {
  set(setPendingAtom, null)
  set(settleSavedStateAtom)
  const undoHistory = [...get(undoHistoryAtom)]
  const state = undoHistory.pop()
  if (state) {
    set(undoHistoryAtom, undoHistory)
    set(redoHistoryAtom, (prev) => [...prev, snapshot(get)])
    restore(set, state)
  }
})
const redoAtom = atom(null, (get, set) => {
  set(setPendingAtom, null)
  set(settleSavedStateAtom)
  const redoHistory = [...get(redoHistoryAtom)]
  const state = redoHistory.pop()
  if (state) {
    set(redoHistoryAtom, redoHistory)
    set(undoHistoryAtom, (prev) => [...prev, snapshot(get)])
    restore(set, state)
  }
})
const clearHistoryAtom = atom(null, (_get, set) => {
  set(setPendingAtom, null)
  set(undoHistoryAtom, [])
  set(redoHistoryAtom, [])
})
