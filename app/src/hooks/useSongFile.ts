import { useToast } from "dialog-hooks"
import { type ChangeEvent, useCallback } from "react"
import { useCreateSong, useOpenSong } from "../actions"
import { saveFile, saveFileAs, useOpenFile } from "../actions/file"
import { saveSong } from "../actions/saveSong"
import { useLocalization } from "../localize/useLocalization"
import { autoSaveService, songStore } from "../services/services"
import { useAutoSave } from "./useAutoSave"
import { useSongCallback } from "./useSongCallback"

export const useSongFile = () => {
  "use no memo"
  const isSaved = useSongCallback((song) => song.isSaved)
  const toast = useToast()
  const localized = useLocalization()
  const createSong = useCreateSong()
  const openSong = useOpenSong()
  const openFile = useOpenFile()
  const { onUserExplicitAction } = useAutoSave()
  const saveSongFile = useSongCallback((song) => saveFile(song))
  const saveSongFileAs = useSongCallback((song) => saveFileAs(song))

  return {
    createNewSong: useCallback(async () => {
      if (isSaved() || window.confirm(localized["confirm-new"])) {
        createSong()
      }
    }, [isSaved, localized, createSong]),
    openSong: useCallback(async () => {
      try {
        if (isSaved() || window.confirm(localized["confirm-open"])) {
          await openFile()
        }
      } catch (e) {
        toast.error((e as Error).message)
      }
    }, [isSaved, localized, openFile, toast]),
    openSongLegacy: useCallback(
      async (e: ChangeEvent<HTMLInputElement>) => {
        try {
          if (isSaved() || window.confirm(localized["confirm-new"])) {
            await openSong(e.currentTarget)
          }
        } catch (e) {
          toast.error((e as Error).message)
        }
      },
      [isSaved, localized, openSong, toast],
    ),
    saveSong: useCallback(async () => {
      await saveSongFile()
      onUserExplicitAction()
    }, [saveSongFile, onUserExplicitAction]),
    saveAsSong: useCallback(async () => {
      await saveSongFileAs()
      onUserExplicitAction()
    }, [saveSongFileAs, onUserExplicitAction]),
    downloadSong: useCallback(async () => {
      saveSong({ songStore, autoSaveService })
    }, []),
  }
}
