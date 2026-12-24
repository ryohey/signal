import type { Player } from "@signal-app/player"
import type { MIDIRecorder } from "../services/MIDIRecorder"

export const toggleRecording = ({
  player,
  midiRecorder,
  pushHistory,
}: {
  player: Pick<Player, "play" | "stop">
  midiRecorder: Pick<MIDIRecorder, "isRecording" | "start" | "stop">
  pushHistory: () => void
}) => {
  if (midiRecorder.isRecording) {
    midiRecorder.stop()
    player.stop()
  } else {
    // Everything recorded until the stop is one step for undo
    pushHistory()
    midiRecorder.start()
    player.play()
  }
}
