import type { Song } from "@signal-app/core"
import { useProgress, useToast } from "dialog-hooks"
import { useEffect, useEffectEvent, useState } from "react"
import { useSetSong } from "../../../actions"
import { getCloudSongId } from "../../../helpers/songUrl"
import { useAuth } from "../../../hooks/useAuth"
import { useAutoSave } from "../../../hooks/useAutoSave"
import { useRootView } from "../../../hooks/useRootView"
import { useLocalization } from "../../../localize/useLocalization"
import { getCloud } from "../../../services/cloud"
import { songStore } from "../../../services/services"
import { useLoadSongFromAddress } from "./cloudSong"

// Opens the cloud song that the address leads to (/edit?song=<id>).
// Signed out, a public song opens as a copy. It may still be the user's own, and
// a private one may be too, so both are opened again after signing in.
export const useOpenSongFromUrl = (onError: (e: Error) => void) => {
  const setSong = useSetSong()
  const loadSong = useLoadSongFromAddress()
  const { isLoggedIn } = useAuth()
  const { shouldShowAutoSaveDialog } = useAutoSave()
  const { setOpenSignInDialog } = useRootView()
  const { show: showProgress } = useProgress()
  const toast = useToast()
  const localized = useLocalization()
  // currentSong is what was open while the user was signed out
  const [waiting, setWaiting] = useState<{
    songId: string
    currentSong: Song
    isCopy: boolean
  } | null>(null)

  const open = (song: Song) => {
    setSong(song)
    if (song.cloudSongId === null) {
      toast.info(localized["cloud-song-copied"])
    }
  }

  const withProgress = async (action: () => Promise<void>) => {
    const closeProgress = showProgress(localized["loading-file"])
    try {
      await action()
    } catch (e) {
      onError(e as Error)
    }
    closeProgress()
  }

  const onSignIn = useEffectEvent(async () => {
    if (waiting === null) {
      return
    }
    setWaiting(null)
    // Do not replace what the user has opened or written in the meantime
    const isUntouched = () =>
      songStore.song === waiting.currentSong && songStore.song.isSaved
    if (!isUntouched()) {
      return
    }
    await withProgress(async () => {
      const song = await loadSong(waiting.songId)
      if (song === null) {
        throw new Error(localized["cloud-song-not-found"])
      }
      const isSameCopy = waiting.isCopy && song.cloudSongId === null
      if (!isSameCopy && isUntouched()) {
        open(song)
      }
    })
  })

  useEffect(() => {
    if (isLoggedIn && waiting !== null) {
      onSignIn()
    }
  }, [isLoggedIn, waiting])

  return async () => {
    const songId = getCloudSongId(window.location.href)
    if (songId === null) {
      return
    }
    await withProgress(async () => {
      const song = await loadSong(songId)
      const isSignedIn = (await getCloud().auth.getAccount()) !== null
      if (song !== null) {
        open(song)
      } else if (isSignedIn) {
        throw new Error(localized["cloud-song-not-found"])
      }
      if (isSignedIn) {
        return
      }
      setWaiting({
        songId,
        currentSong: songStore.song,
        isCopy: song !== null,
      })
      if (song === null) {
        toast.info(localized["sign-in-to-open-song"])
        // The dialog for unsaved work comes first
        if (!shouldShowAutoSaveDialog()) {
          setOpenSignInDialog(true)
        }
      }
    })
  }
}
