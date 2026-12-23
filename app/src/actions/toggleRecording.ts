import type { Player } from "@signal-app/player"
import type { MIDIRecorder } from "../services/MIDIRecorder"

export const toggleRecording = ({
  player,
  midiRecorder,
}: {
  player: Pick<Player, "play" | "stop">
  midiRecorder: Pick<MIDIRecorder, "isRecording" | "start" | "stop">
}) => {
  if (midiRecorder.isRecording) {
    midiRecorder.stop()
    player.stop()
  } else {
    midiRecorder.start()
    player.play()
  }
}
