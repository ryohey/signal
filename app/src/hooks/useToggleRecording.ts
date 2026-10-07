import { usePlayer } from "./usePlayer"
import { useStores } from "./useStores"

export const useToggleRecording = () => {
  "use memo"
  const { midiRecorder } = useStores()
  const { play, stop } = usePlayer()

  return () => {
    if (midiRecorder.isRecording) {
      midiRecorder.stop()
      stop()
    } else {
      midiRecorder.start()
      play()
    }
  }
}
