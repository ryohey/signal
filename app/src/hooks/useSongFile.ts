import { useToast } from "dialog-hooks"
import { useCreateSong, useOpenSong } from "../actions"
import { saveFile, saveFileAs, useOpenFile } from "../actions/file"
import { saveSong } from "../actions/saveSong"
import { pickFile } from "../helpers/pickFile"
import { useLocalization } from "../localize/useLocalization"
import { autoSaveService, songStore } from "../services/services"
import { useAutoSave } from "./useAutoSave"
import { useSongCallback } from "./useSongCallback"

export const useSongFile = () => {
  const isSaved = useSongCallback((song) => song.isSaved)
  const toast = useToast()
  const localized = useLocalization()
  const createSong = useCreateSong()
  const openSong = useOpenSong()
  const openFile = useOpenFile()
  const { onUserExplicitAction } = useAutoSave()
  const saveSongFile = useSongCallback((song) => saveFile(song))
  const saveSongFileAs = useSongCallback((song) => saveFileAs(song))

  // Ask before discarding unsaved changes
  const confirmDiscard = (message: string) =>
    isSaved() || window.confirm(message)

  return {
    createNewSong: async () => {
      if (confirmDiscard(localized["confirm-new"])) {
        createSong()
      }
    },
    openSong: async () => {
      if (!confirmDiscard(localized["confirm-open"])) {
        return
      }
      try {
        await openFile()
      } catch (e) {
        toast.error((e as Error).message)
      }
    },
    openSongLegacy: async () => {
      const file = await pickFile(".mid,audio/midi")
      if (file === null || !confirmDiscard(localized["confirm-open"])) {
        return
      }
      try {
        await openSong(file)
      } catch (e) {
        toast.error((e as Error).message)
      }
    },
    saveSong: async () => {
      await saveSongFile()
      onUserExplicitAction()
    },
    saveAsSong: async () => {
      await saveSongFileAs()
      onUserExplicitAction()
    },
    downloadSong: async () => {
      saveSong({ songStore, autoSaveService })
    },
  }
}
