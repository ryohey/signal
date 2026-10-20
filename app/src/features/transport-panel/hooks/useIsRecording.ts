import { useSyncExternalStore } from "react"
import { midiRecorder } from "../../../services/services"

export function useIsRecording() {
  return useSyncExternalStore(
    midiRecorder.onIsRecordingChanged.subscribe,
    () => midiRecorder.isRecording,
  )
}
