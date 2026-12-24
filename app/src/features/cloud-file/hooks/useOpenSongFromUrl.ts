import type { Song } from "@signal-app/core"
import { useProgress, useToast } from "dialog-hooks"
import { useEffect, useEffectEvent, useState } from "react"
import { useSetSong } from "../../../actions"
import { auth } from "../../../firebase/firebase"
import { getCloudSongId } from "../../../helpers/songUrl"
import { useAuth } from "../../../hooks/useAuth"
import { useAutoSave } from "../../../hooks/useAutoSave"
import { useRootView } from "../../../hooks/useRootView"
import { useLocalization } from "../../../localize/useLocalization"
import { songStore } from "../../../services/services"
import { useLoadOwnSong } from "./cloudSong"

// Opens the user's own cloud song that the address leads to (/edit?song=<id>).
// Without a user it asks to sign in, and opens the song after that.
export const useOpenSongFromUrl = (onError: (e: Error) => void) => {
  const setSong = useSetSong()
  const loadOwnSong = useLoadOwnSong()
  const { authUser } = useAuth()
  const { shouldShowAutoSaveDialog } = useAutoSave()
  const { setOpenSignInDialog } = useRootView()
  const { show: showProgress } = useProgress()
  const toast = useToast()
  const localized = useLocalization()
  // currentSong is what was open when the user was asked to sign in
  const [waiting, setWaiting] = useState<{
    songId: string
    currentSong: Song
  } | null>(null)

  const open = async (songId: string) => {
    const song = await loadOwnSong(songId)
    if (song === null) {
      throw new Error(localized["cloud-song-not-found"])
    }
    setSong(song)
  }

  const withProgress = async (action: () => Promise<void>) => {
    const closeProgress = showProgress(localized["loading-file"])
    try {
      await action()
    } catch (e) {
      onError(e as Error)
    } finally {
      closeProgress()
    }
  }

  const onSignIn = useEffectEvent(async () => {
    if (waiting === null) {
      return
    }
    setWaiting(null)
    // Do not replace what the user has opened or written in the meantime
    if (songStore.song !== waiting.currentSong || !songStore.song.isSaved) {
      return
    }
    await withProgress(() => open(waiting.songId))
  })

  useEffect(() => {
    if (authUser !== null && waiting !== null) {
      onSignIn()
    }
  }, [authUser, waiting])

  return async () => {
    const songId = getCloudSongId(window.location.href)
    if (songId === null) {
      return
    }
    await withProgress(async () => {
      // The user of the last visit is restored asynchronously
      await auth.authStateReady()
      if (auth.currentUser !== null) {
        await open(songId)
        return
      }
      setWaiting({ songId, currentSong: songStore.song })
      toast.info(localized["sign-in-to-open-song"])
      // The dialog for unsaved work comes first
      if (!shouldShowAutoSaveDialog()) {
        setOpenSignInDialog(true)
      }
    })
  }
}
