import { useSyncExternalStore } from "react"
import { useStores } from "../../../hooks/useStores"

export function useIsRecording() {
  const { midiRecorder } = useStores()
  return useSyncExternalStore(
    midiRecorder.onIsRecordingChanged.subscribe,
    () => midiRecorder.isRecording,
  )
}
