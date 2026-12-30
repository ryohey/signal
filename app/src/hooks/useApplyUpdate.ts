import { useState } from "react"
import { useIsRecording } from "../features/transport-panel/hooks/useIsRecording"
import { reloadPage } from "../helpers/reloadPage"
import { activateUpdate } from "../helpers/webUpdate"
import { useLocalization } from "../localize/useLocalization"
import { midiRecorder, songStore } from "../services/services"

export function useApplyUpdate() {
  const recording = useIsRecording()
  const [busy, setBusy] = useState(false)
  const t = useLocalization()
  const apply = () =>
    applyUpdate(t["discard-and-update"], t["update-failed"], setBusy)
  return { apply, disabled: busy || recording }
}

async function applyUpdate(
  confirmText: string,
  failureText: string,
  setBusy: (busy: boolean) => void,
) {
  const song = songStore.song
  if (
    midiRecorder.isRecording ||
    (!song.isSaved && !window.confirm(confirmText))
  ) {
    return
  }
  let edited = false
  const unsubscribe = song.onContentChanged.subscribe(() => {
    edited = true
  })
  setBusy(true)
  try {
    const ready = await activateUpdate()
    if (!ready) {
      window.alert(failureText)
      return
    }
    // A slow activation must not discard edits made after the confirmation.
    if (!edited && songStore.song === song && !midiRecorder.isRecording) {
      reloadPage()
    }
  } catch {
    window.alert(failureText)
  } finally {
    unsubscribe()
    setBusy(false)
  }
}
