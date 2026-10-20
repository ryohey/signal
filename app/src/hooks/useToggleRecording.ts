import { midiRecorder } from "../services/services"
import { usePlayer } from "./usePlayer"

export const useToggleRecording = () => {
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
