import { isRunningInElectron } from "@signal-app/core"
import { fastForwardOneBar, rewindOneBar, stop } from "../actions"
import { hasFSAccess } from "../actions/file"
import { toggleRecording } from "../actions/toggleRecording"
import { fileInputID } from "../components/Navigation/LegacyFileMenu"
import { useCloudFile } from "../features/cloud-file/hooks/useCloudFile"
import { useLocalization } from "../localize/useLocalization"
import { midiRecorder, player, songStore } from "../services/services"
import { useAuth } from "./useAuth"
import { useElectronSongFile } from "./useElectronSongFile"
import { useHistory } from "./useHistory"
import { useKeyboardShortcut } from "./useKeyboardShortcut"
import { usePlayer } from "./usePlayer"
import { useRootView } from "./useRootView"
import { useRouter } from "./useRouter"
import { useSongCallback } from "./useSongCallback"
import { useSongFile } from "./useSongFile"

export const useGlobalKeyboardShortcut = () => {
  const { isLoggedIn } = useAuth()
  const { setOpenHelpDialog } = useRootView()
  const { setPath } = useRouter()
  const { playOrPause } = usePlayer()
  const isSaved = useSongCallback((song) => song.isSaved)
  const { undo, redo, pushHistory } = useHistory()
  const { createNewSong, openSong, saveSong, saveAsSong, downloadSong } =
    useSongFile()
  const {
    openSong: openCloudSong,
    saveSong: saveCloudSong,
    saveAsSong: saveCloudAsSong,
  } = useCloudFile()
  const electronSongFile = useElectronSongFile()
  const localized = useLocalization()

  const openLegacy = async () => {
    if (isSaved() || window.confirm(localized["confirm-open"])) {
      document.getElementById(fileInputID)?.click()
    }
  }

  const handleOpen = async () => {
    if (isLoggedIn) {
      await openCloudSong()
    } else if (isRunningInElectron()) {
      await electronSongFile.openSong()
    } else if (hasFSAccess) {
      await openSong()
    } else {
      await openLegacy()
    }
  }

  const handleSave = async () => {
    if (isLoggedIn) {
      await saveCloudSong()
    } else if (isRunningInElectron()) {
      await electronSongFile.saveSong()
    } else if (hasFSAccess) {
      await saveSong()
    } else {
      await downloadSong()
    }
  }

  const handleSaveAs = async () => {
    if (isLoggedIn) {
      await saveCloudAsSong()
    } else if (isRunningInElectron()) {
      await electronSongFile.saveAsSong()
    } else if (hasFSAccess) {
      await saveAsSong()
    } else {
      await downloadSong()
    }
  }

  const actions = [
    // Play/Pause (Space)
    { code: "Space", run: playOrPause },
    // Undo (Meta-Z)
    {
      code: "KeyZ",
      metaKey: true,
      run: undo,
    },
    // Redo (Shift-Meta-Z)
    {
      code: "KeyZ",
      metaKey: true,
      shiftKey: true,
      run: redo,
    },
    // Redo (Meta-Y)
    { code: "KeyY", metaKey: true, run: redo },
    // Help (?)
    {
      code: "Slash",
      shiftKey: true,
      run: () => setOpenHelpDialog(true),
    },
    // Stop (Enter)
    { code: "Enter", run: () => stop({ player }) },
    // Rewind one bar (A)
    { code: "KeyA", run: () => rewindOneBar({ player, songStore }) },
    // Fast forward one bar (D)
    { code: "KeyD", run: () => fastForwardOneBar({ player, songStore }) },
    // Toggle recording (R)
    {
      code: "KeyR",
      run: () => toggleRecording({ player, midiRecorder, pushHistory }),
    },
    // Switch to piano roll (Meta-1)
    {
      code: "Digit1",
      metaKey: true,
      run: () => setPath("/track"),
    },
    // Switch to arrange roll (Meta-2)
    {
      code: "Digit2",
      metaKey: true,
      run: () => setPath("/arrange"),
    },
    // Switch to tempo roll (Meta-3)
    {
      code: "Digit3",
      metaKey: true,
      run: () => setPath("/tempo"),
    },
    // Save (Meta-S)
    {
      code: "KeyS",
      metaKey: true,
      run: handleSave,
    },
    // Save (Alt-S)
    {
      code: "KeyS",
      altKey: true,
      run: handleSave,
    },
    // Save As (Shift-Meta-S)
    {
      code: "KeyS",
      shiftKey: true,
      metaKey: true,
      run: handleSaveAs,
    },
    // Save As (Shift-Alt-S)
    {
      code: "KeyS",
      shiftKey: true,
      altKey: true,
      run: handleSaveAs,
    },
    // Open (Meta-O)
    {
      code: "KeyO",
      metaKey: true,
      run: handleOpen,
    },
    // Open (Alt-O)
    {
      code: "KeyO",
      altKey: true,
      run: handleOpen,
    },
    // New (Meta-N)
    {
      code: "KeyN",
      metaKey: true,
      run: createNewSong,
    },
    // New (Alt-N)
    {
      code: "KeyN",
      altKey: true,
      run: createNewSong,
    },
  ]

  return useKeyboardShortcut({
    actions,
  })
}
