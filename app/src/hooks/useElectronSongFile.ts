import { type Song, songToMidi } from "@signal-app/core"
import { useSetSong } from "../actions"
import { songFromArrayBuffer } from "../actions/songFromFile"
import { useLocalization } from "../localize/useLocalization"
import { autoSaveService, songStore } from "../services/services"
import { useSongCallback } from "./useSongCallback"

// Menu and keyboard handlers can be mounted separately.
const saving = new WeakSet<Song>()

const save = async (filepath?: string) => {
  const { song } = songStore
  if (saving.has(song)) {
    return
  }
  saving.add(song)
  let changed = false
  const unsubscribe = song.onContentChanged.subscribe(() => {
    changed = true
  })
  try {
    const path = filepath || (await window.electronAPI.showSaveDialog())?.path
    if (!path || song !== songStore.song || changed) {
      return
    }
    await window.electronAPI.saveFile(
      path,
      songToMidi(song).buffer as ArrayBuffer,
    )
    if (song !== songStore.song || changed) {
      return
    }
    song.filepath = path
    song.isSaved = true
    autoSaveService.onUserExplicitAction()
    if (!filepath) {
      window.electronAPI.addRecentDocument(path)
    }
  } catch (e) {
    alert((e as Error).message)
  } finally {
    unsubscribe()
    saving.delete(song)
  }
}

// Opens and saves files of the computer in the desktop app, for the menu bar
// as well as for the keys.
export const useElectronSongFile = () => {
  const isSaved = useSongCallback((song) => song.isSaved)
  const localized = useLocalization()
  const setSong = useSetSong()

  const loadSong = (data: ArrayBuffer, filePath: string) => {
    setSong(songFromArrayBuffer(data, filePath))
    window.electronAPI.addRecentDocument(filePath)
  }

  // Ask before discarding unsaved changes
  const confirmOpen = () =>
    isSaved() || window.confirm(localized["confirm-open"])

  return {
    openSong: async () => {
      if (!confirmOpen()) {
        return
      }
      try {
        const res = await window.electronAPI.showOpenDialog()
        if (res === null) {
          return // canceled
        }
        loadSong(res.content, res.path)
      } catch (e) {
        alert((e as Error).message)
      }
    },
    openFile: async (
      filePath: string,
      confirm: () => boolean | Promise<boolean> = confirmOpen,
    ) => {
      if (!(await confirm())) {
        return
      }
      try {
        loadSong(await window.electronAPI.readFile(filePath), filePath)
      } catch (e) {
        alert((e as Error).message)
      }
    },
    saveSong: () => save(songStore.song.filepath ?? undefined),
    saveAsSong: () => save(),
  }
}
