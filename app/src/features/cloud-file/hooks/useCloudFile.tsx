import type { CloudSong } from "@signal-app/api"
import { emptySong } from "@signal-app/core"
import { useDialog, useProgress, usePrompt, useToast } from "dialog-hooks"
import { atom, useAtomValue, useSetAtom } from "jotai"
import { orderBy } from "lodash-es"
import type { ChangeEvent } from "react"
import { useOpenSong, useSetSong } from "../../../actions"
import { hasFSAccess, saveFileAs, useOpenFile } from "../../../actions/file"
import { saveSong } from "../../../actions/saveSong"
import { useAutoSave } from "../../../hooks/useAutoSave"
import { useRootView } from "../../../hooks/useRootView"
import { useSongCallback } from "../../../hooks/useSongCallback"
import { useLocalization } from "../../../localize/useLocalization"
import {
  cloudSongDataRepository,
  cloudSongRepository,
} from "../../../services/repositories"
import { autoSaveService, songStore } from "../../../services/services"
import { useCreateSong, useUpdateSong } from "./cloudSong"

export const useCloudFile = () => {
  "use no memo"
  const { setOpenCloudFileDialog, setOpenPublishDialog } = useRootView()
  const getName = useSongCallback((song) => song.name)
  const setName = useSongCallback((song, name: string) => {
    song.name = name
  })
  const isSaved = useSongCallback((song) => song.isSaved)
  const isCloudSaved = useSongCallback((song) => song.cloudSongId !== null)
  const saveSongFileAs = useSongCallback((song) => saveFileAs(song))
  const toast = useToast()
  const prompt = usePrompt()
  const dialog = useDialog()
  const { show: showProgress } = useProgress()
  const localized = useLocalization()
  const setSong = useSetSong()
  const openSong = useOpenSong()
  const openFile = useOpenFile()
  const updateSong = useUpdateSong()
  const createSong = useCreateSong()
  const { onUserExplicitAction } = useAutoSave()
  const loadFiles = useLoadFiles()
  const deleteSong = useDeleteSong()

  // true: saved
  // false: canceled at the name prompt or failed to save
  const saveOrCreateSong = async (): Promise<boolean> => {
    if (getName().length === 0) {
      const text = await prompt.show({
        title: localized["save-as"],
      })
      if (text === null || text.length === 0) {
        return false
      }
      setName(text)
    }
    const isNewSong = !isCloudSaved()
    const closeProgress = showProgress(localized["song-saving"])
    try {
      if (isNewSong) {
        await createSong()
        onUserExplicitAction()
        toast.success(localized["song-created"])
      } else {
        await updateSong()
        onUserExplicitAction()
        toast.success(localized["song-saved"])
      }
    } catch (e) {
      alert((e as Error).message)
      return false
    } finally {
      closeProgress()
    }
    return true
  }

  // true: saved or not necessary
  // false: canceled
  const saveIfNeeded = async (): Promise<boolean> => {
    if (isSaved()) {
      return true
    }

    const res = await dialog.show({
      title: localized["save-changes"],
      actions: [
        { title: localized["yes"], key: "yes" },
        { title: localized["no"], key: "no" },
        { title: localized["cancel"], key: "cancel" },
      ],
    })
    switch (res) {
      case "yes":
        return await saveOrCreateSong()
      case "no":
        return true
      case "cancel":
        return false
    }
  }

  return {
    get isLoading() {
      return useAtomValue(isLoadingAtom)
    },
    get dateType() {
      return useAtomValue(dateTypeAtom)
    },
    get files() {
      return useAtomValue(sortedFilesAtom)
    },
    get selectedColumn() {
      return useAtomValue(selectedColumnAtom)
    },
    get sortAscending() {
      return useAtomValue(sortAscendingAtom)
    },
    setDateType: useSetAtom(dateTypeAtom),
    setSelectedColumn: useSetAtom(selectedColumnAtom),
    setSortAscending: useSetAtom(sortAscendingAtom),
    loadFiles: loadFiles,
    async createNewSong() {
      try {
        if (!(await saveIfNeeded())) {
          return
        }
        const newSong = emptySong()
        setSong(newSong)
      } catch (e) {
        toast.error((e as Error).message)
      }
    },
    async openSong() {
      try {
        if (!(await saveIfNeeded())) {
          return
        }
        setOpenCloudFileDialog(true)
      } catch (e) {
        toast.error((e as Error).message)
      }
    },
    async saveSong() {
      await saveOrCreateSong()
    },
    async saveAsSong() {
      try {
        const text = await prompt.show({
          title: localized["save-as"],
          initialText: getName(),
        })
        if (text !== null && text.length > 0) {
          setName(text)
        } else {
          return
        }
        await createSong()
        onUserExplicitAction()
        toast.success(localized["song-saved"])
      } catch (e) {
        toast.error((e as Error).message)
      }
    },
    async renameSong() {
      try {
        const text = await prompt.show({
          title: localized["rename"],
        })
        if (text !== null && text.length > 0) {
          setName(text)
        } else {
          return
        }
        if (isCloudSaved()) {
          await updateSong()
          onUserExplicitAction()
        } else {
          await createSong()
          onUserExplicitAction()
        }
        toast.success(localized["song-saved"])
      } catch (e) {
        toast.error((e as Error).message)
      }
    },
    async importSong() {
      try {
        if (!(await saveIfNeeded())) {
          return
        }
        await openFile()
        await saveOrCreateSong()
      } catch (e) {
        toast.error((e as Error).message)
      }
    },
    async importSongLegacy(e: ChangeEvent<HTMLInputElement>) {
      try {
        await openSong(e.currentTarget)
        await saveOrCreateSong()
      } catch (e) {
        toast.error((e as Error).message)
      }
    },
    async exportSong() {
      try {
        if (hasFSAccess) {
          await saveSongFileAs()
          onUserExplicitAction()
        } else {
          saveSong({ songStore, autoSaveService })
        }
      } catch (e) {
        toast.error((e as Error).message)
      }
    },
    async publishSong() {
      setOpenPublishDialog(true)
    },
    deleteSong,
  }
}

// atoms
const isLoadingAtom = atom(false)
const selectedColumnAtom = atom<"name" | "date">("date")
const dateTypeAtom = atom<"created" | "updated">("created")
const sortAscendingAtom = atom(false)
const filesAtom = atom<CloudSong[]>([])

// derived atom for sorted files
const sortedFilesAtom = atom((get) => {
  const files = get(filesAtom)
  const selectedColumn = get(selectedColumnAtom)
  const dateType = get(dateTypeAtom)
  const sortAscending = get(sortAscendingAtom)

  return orderBy(
    files,
    (data) => {
      switch (selectedColumn) {
        case "name":
          return data.name
        case "date":
          switch (dateType) {
            case "created":
              return data.createdAt.getTime()
            case "updated":
              return data.updatedAt.getTime()
          }
      }
    },
    sortAscending ? "asc" : "desc",
  )
})

function useDeleteSong() {
  "use no memo"
  const loadFiles = useLoadFiles()

  return async (song: CloudSong) => {
    await cloudSongDataRepository.delete(song.songDataId)
    await cloudSongRepository.delete(song.id)

    if (songStore.song.cloudSongId === song.id) {
      songStore.song.cloudSongId = null
      songStore.song.cloudSongDataId = null
    }
    await loadFiles()
  }
}

function useLoadFiles() {
  const setIsLoading = useSetAtom(isLoadingAtom)
  const setFiles = useSetAtom(filesAtom)

  return async () => {
    setIsLoading(true)
    const files = await cloudSongRepository.getMySongs()
    setFiles(files)
    setIsLoading(false)
  }
}
