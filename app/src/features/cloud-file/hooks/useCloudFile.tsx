import { emptySong } from "@signal-app/core"
import { useDialog, useProgress, usePrompt, useToast } from "dialog-hooks"
import { atom } from "jotai"
import { atomSlice, useAtomSlice } from "jotai-slice"
import { orderBy } from "lodash-es"
import { useOpenSong, useSetSong } from "../../../actions"
import { exportFile, hasFSAccess, useOpenFile } from "../../../actions/file"
import { pickFile } from "../../../helpers/pickFile"
import { useAutoSave } from "../../../hooks/useAutoSave"
import { useRootView } from "../../../hooks/useRootView"
import { useSongCallback } from "../../../hooks/useSongCallback"
import { useLocalization } from "../../../localize/useLocalization"
import { downloadSongAsMidi } from "../../../midi/downloadSongAsMidi"
import { songStore } from "../../../services/services"
import {
  type CloudSong,
  CloudSongChangedError,
  deleteCloudSong,
  listOwnSongs,
} from "../cloudSongs"
import { useCreateSong, useUpdateSong } from "./cloudSong"
import { useReloadSong } from "./useReloadSong"

export const useCloudFile = () => {
  const { setOpenCloudFileDialog, setOpenPublishDialog } = useRootView()
  const getName = useSongCallback((song) => song.name)
  const setName = useSongCallback((song, name: string) => {
    song.name = name
  })
  const isSaved = useSongCallback((song) => song.isSaved)
  const isCloudSaved = useSongCallback((song) => song.cloudSongId !== null)
  const exportSongFile = useSongCallback((song) => exportFile(song))
  const downloadSong = useSongCallback((song) => downloadSongAsMidi(song))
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
  const reloadSong = useReloadSong()
  const { onUserExplicitAction } = useAutoSave()

  const withProgress = async (save: () => Promise<void>): Promise<true> => {
    const closeProgress = showProgress(localized["song-saving"])
    await save().finally(closeProgress)
    return true
  }

  // Asks first when the stored song has changes that are not in the editor
  // true: saved
  // false: canceled, or loaded the stored song instead
  const saveOverStored = async (): Promise<boolean> => {
    try {
      return await withProgress(() => updateSong({ overwrite: false }))
    } catch (e) {
      if (!(e instanceof CloudSongChangedError)) {
        throw e
      }
    }
    const res = await dialog.show({
      title: localized["cloud-song-changed"],
      message: localized["cloud-song-changed-description"],
      actions: [
        { title: localized["overwrite"], key: "overwrite" },
        { title: localized["reload-song"], key: "reload" },
        { title: localized["cancel"], key: "cancel" },
      ],
    })
    switch (res) {
      case "overwrite":
        return await withProgress(() => updateSong({ overwrite: true }))
      case "reload":
        await reloadSong()
        return false
      default:
        return false
    }
  }

  // true: saved
  // false: canceled or failed to save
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
    const save = isNewSong ? () => withProgress(createSong) : saveOverStored
    try {
      const isStored = await save()
      if (!isStored) {
        return false
      }
    } catch (e) {
      alert((e as Error).message)
      return false
    }
    onUserExplicitAction()
    toast.success(localized[isNewSong ? "song-created" : "song-saved"])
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

  // Shows a toast when the action fails instead of letting the error escape
  const withErrorToast = async (action: () => Promise<void>) => {
    try {
      await action()
    } catch (e) {
      toast.error((e as Error).message)
    }
  }

  // Asks for a name and applies it; false when canceled or left empty
  const promptName = async (title: string, initialText = "") => {
    const text = await prompt.show({ title, initialText })
    if (text === null || text.length === 0) {
      return false
    }
    setName(text)
    return true
  }

  return {
    saveIfNeeded,
    createNewSong: () =>
      withErrorToast(async () => {
        if (!(await saveIfNeeded())) {
          return
        }
        setSong(emptySong())
      }),
    openSong: () =>
      withErrorToast(async () => {
        if (!(await saveIfNeeded())) {
          return
        }
        setOpenCloudFileDialog(true)
      }),
    async saveSong() {
      await saveOrCreateSong()
    },
    saveAsSong: () =>
      withErrorToast(async () => {
        if (!(await promptName(localized["save-as"], getName()))) {
          return
        }
        await createSong()
        onUserExplicitAction()
        toast.success(localized["song-saved"])
      }),
    renameSong: () =>
      withErrorToast(async () => {
        if (!(await promptName(localized["rename"]))) {
          return
        }
        if (
          !(await (isCloudSaved()
            ? saveOverStored()
            : withProgress(createSong)))
        ) {
          return
        }
        onUserExplicitAction()
        toast.success(localized["song-saved"])
      }),
    importSong: () =>
      withErrorToast(async () => {
        if (!(await saveIfNeeded())) {
          return
        }
        await openFile()
        await saveOrCreateSong()
      }),
    importSongLegacy: () =>
      withErrorToast(async () => {
        const file = await pickFile()
        if (file === null) {
          return
        }
        await openSong(file)
        await saveOrCreateSong()
      }),
    // Only makes a copy: the changes are still not in the cloud
    exportSong: () =>
      withErrorToast(async () => {
        if (hasFSAccess) {
          await exportSongFile()
        } else {
          downloadSong()
        }
      }),
    async publishSong() {
      setOpenPublishDialog(true)
    },
  }
}

export const useCloudFileList = () => useAtomSlice(cloudFileListSlice)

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

// actions
const loadFilesAtom = atom(null, async (_get, set) => {
  set(isLoadingAtom, true)
  const files = await listOwnSongs()
  set(filesAtom, files)
  set(isLoadingAtom, false)
})

const deleteSongAtom = atom(null, async (_get, set, song: CloudSong) => {
  await deleteCloudSong(song.id)

  if (songStore.song.cloudSongId === song.id) {
    songStore.song.cloudSongId = null
  }
  await set(loadFilesAtom)
})

const cloudFileListSlice = atomSlice({
  state: {
    isLoading: atom((get) => get(isLoadingAtom)),
    files: sortedFilesAtom,
    dateType: dateTypeAtom,
    selectedColumn: selectedColumnAtom,
    sortAscending: sortAscendingAtom,
  },
  actions: {
    loadFiles: loadFilesAtom,
    deleteSong: deleteSongAtom,
  },
})
