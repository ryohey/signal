import { isRunningInElectron } from "@signal-app/core"
import { useProgress } from "dialog-hooks"
import { type FC, useEffect, useEffectEvent, useRef, useState } from "react"
import { useSetSong } from "../../actions"
import { songFromArrayBuffer } from "../../actions/songFromFile"
import { useLoadSongFromExternalMidiFile } from "../../features/cloud-file/hooks/cloudSong"
import { useOpenSongFromUrl } from "../../features/cloud-file/hooks/useOpenSongFromUrl"
import { useMIDIDevice } from "../../features/midi-device/hooks/useMIDIDevice"
import { useSoundFont } from "../../features/soundfont/hooks/useSoundFont"
import { getCloudSongId, getExternalMidiUrl } from "../../helpers/songUrl"
import { useAutoSave } from "../../hooks/useAutoSave"
import { useLocalization } from "../../localize/useLocalization"
import { initServices } from "../../services/initServices"
import { AutoSaveDialog } from "../AutoSaveDialog/AutoSaveDialog"
import { InitializeErrorDialog } from "./InitializeErrorDialog"

export const OnInit: FC = () => {
  "use no memo"
  const setSong = useSetSong()
  const loadSongFromExternalMidiFile = useLoadSongFromExternalMidiFile()

  const [isErrorDialogOpen, setIsErrorDialogOpen] = useState(false)
  const [errorMessage, setErrorMessage] = useState("")
  const [isAutoSaveDialogOpen, setIsAutoSaveDialogOpen] = useState(false)
  const { show: showProgress } = useProgress()
  const localized = useLocalization()
  const { shouldShowAutoSaveDialog } = useAutoSave()
  const { initSoundFont } = useSoundFont()
  const { initMIDIDevice } = useMIDIDevice()
  const didInit = useRef(false)
  const openSongFromUrl = useOpenSongFromUrl((e) => {
    setIsErrorDialogOpen(true)
    setErrorMessage(e.message)
  })

  const init = async () => {
    const closeProgress = showProgress(localized["initializing"])
    try {
      await initServices()
      await initSoundFont()
      await initMIDIDevice()
    } catch (e) {
      setIsErrorDialogOpen(true)
      setErrorMessage((e as Error).message)
    } finally {
      closeProgress()
    }
  }

  const loadExternalMidiIfNeeded = async () => {
    const { href } = window.location
    const midiUrl = getExternalMidiUrl(href)

    if (midiUrl !== null && getCloudSongId(href) === null) {
      const closeProgress = showProgress(localized["loading-external-midi"])
      try {
        const song = await loadSongFromExternalMidiFile(midiUrl)
        setSong(song)
      } catch (e) {
        setIsErrorDialogOpen(true)
        setErrorMessage((e as Error).message)
      } finally {
        closeProgress()
      }
    }
  }

  const loadArgumentFileIfNeeded = async () => {
    if (!isRunningInElectron()) {
      return
    }
    const closeProgress = showProgress(localized["loading-file"])
    try {
      const filePath = await window.electronAPI.getArgument()
      if (filePath) {
        const data = await window.electronAPI.readFile(filePath)
        const song = songFromArrayBuffer(data, filePath)
        setSong(song)
      }
    } catch (e) {
      setIsErrorDialogOpen(true)
      setErrorMessage((e as Error).message)
    } finally {
      closeProgress()
    }
  }

  const checkAutoSave = async () => {
    // Skip auto save restore if external file loading is present
    // A cloud song does not skip it, because its address is also there when the
    // page is reloaded after a crash
    const { href } = window.location
    if (getExternalMidiUrl(href) !== null && getCloudSongId(href) === null) {
      return
    }

    // Skip auto save restore if there's an argument file in Electron
    if (isRunningInElectron()) {
      try {
        const filePath = await window.electronAPI.getArgument()
        if (filePath) {
          return
        }
      } catch {
        // Continue if error occurs
      }
    }

    // Check for auto save restore
    if (shouldShowAutoSaveDialog()) {
      setIsAutoSaveDialogOpen(true)
    }
  }

  const onMount = useEffectEvent(async () => {
    await init()
    await openSongFromUrl()
    await loadExternalMidiIfNeeded()
    await loadArgumentFileIfNeeded()
    await checkAutoSave()
  })

  useEffect(() => {
    // StrictMode runs effects twice in development
    if (didInit.current) {
      return
    }
    didInit.current = true
    onMount()
  }, [])

  return (
    <>
      <InitializeErrorDialog
        open={isErrorDialogOpen}
        message={errorMessage}
        onClose={() => setIsErrorDialogOpen(false)}
      />
      <AutoSaveDialog
        open={isAutoSaveDialogOpen}
        onClose={() => setIsAutoSaveDialogOpen(false)}
      />
    </>
  )
}
