import type { Player } from "@signal-app/player"
import type { MIDIRecorder } from "../services/MIDIRecorder"
import { pause } from "./player"

export const toggleRecording = ({
  player,
  midiRecorder,
  pushHistory,
}: {
  player: Pick<Player, "play" | "stopAt" | "timeline">
  midiRecorder: Pick<MIDIRecorder, "isRecording" | "start" | "stop">
  pushHistory: () => void
}) => {
  if (midiRecorder.isRecording) {
    midiRecorder.stop()
    pause({ player })
  } else {
    // Everything recorded until the stop is one step for undo
    pushHistory()
    midiRecorder.start()
    player.play()
  }
}
