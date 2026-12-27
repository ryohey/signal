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
  const save = async (write: typeof saveFile) => {
    const { song } = songStore
    if ((await write(song)) && songStore.song === song && song.isSaved) {
      onUserExplicitAction()
    }
  }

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
    saveSong: () => save(saveFile),
    saveAsSong: () => save(saveFileAs),
    downloadSong: async () => {
      saveSong({ songStore, autoSaveService })
    },
  }
}
