import { songToMidi } from "@signal-app/core"
import { useSetSong } from "../actions"
import { songFromArrayBuffer } from "../actions/songFromFile"
import { useLocalization } from "../localize/useLocalization"
import { useAutoSave } from "./useAutoSave"
import { useSongCallback } from "./useSongCallback"

// Opens and saves files of the computer in the desktop app, for the menu bar
// as well as for the keys.
export const useElectronSongFile = () => {
  const isSaved = useSongCallback((song) => song.isSaved)
  const getFilepath = useSongCallback((song) => song.filepath)
  const markSongAsSavedTo = useSongCallback((song, filepath: string) => {
    song.filepath = filepath
    song.isSaved = true
  })
  const getMidiData = useSongCallback(
    (song) => songToMidi(song).buffer as ArrayBuffer,
  )
  const localized = useLocalization()
  const setSong = useSetSong()
  const { onUserExplicitAction } = useAutoSave()

  const loadSong = (data: ArrayBuffer, filePath: string) => {
    setSong(songFromArrayBuffer(data, filePath))
    window.electronAPI.addRecentDocument(filePath)
  }

  const writeSong = async (filePath: string) => {
    await window.electronAPI.saveFile(filePath, getMidiData())
    markSongAsSavedTo(filePath)
    onUserExplicitAction()
  }

  // Ask before discarding unsaved changes
  const confirmOpen = () =>
    isSaved() || window.confirm(localized["confirm-open"])

  const saveAsSong = async () => {
    try {
      const res = await window.electronAPI.showSaveDialog()
      if (res === null) {
        return // canceled
      }
      await writeSong(res.path)
      window.electronAPI.addRecentDocument(res.path)
    } catch (e) {
      alert((e as Error).message)
    }
  }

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
    saveSong: async () => {
      const filepath = getFilepath()
      if (!filepath) {
        await saveAsSong()
        return
      }
      try {
        await writeSong(filepath)
      } catch (e) {
        alert((e as Error).message)
      }
    },
    saveAsSong,
  }
}
