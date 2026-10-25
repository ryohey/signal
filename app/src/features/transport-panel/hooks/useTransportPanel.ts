import {
  useFastForwardOneBar,
  useRewindOneBar,
  useStop,
} from "../../../actions"
import { toggleRecording } from "../../../actions/toggleRecording"
import { useIsPlaying, usePlayerLoop } from "../../../hooks/usePlayer"
import { midiRecorder, player, synthGroup } from "../../../services/services"
import { useCanRecord } from "../../midi-device/hooks/useMIDIDevice"

export function useTransportPanel() {
  const canRecording = useCanRecord()
  const isPlaying = useIsPlaying()
  const loop = usePlayerLoop()

  return {
    play: player.playOrPause,
    stop: useStop(),
    rewindOneBar: useRewindOneBar(),
    fastForwardOneBar: useFastForwardOneBar(),
    toggleRecording: () => toggleRecording({ player, midiRecorder }),
    toggleEnableLoop: player.toggleEnableLoop,
    toggleMetronome: () => {
      synthGroup.setIsMetronomeEnabled(!synthGroup.isMetronomeEnabled)
    },
    isPlaying,
    isLoopEnabled: loop !== null,
    isLoopActive: loop?.enabled ?? false,
    canRecording,
  }
}
