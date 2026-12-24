import {
  fastForwardOneBar,
  playOrPause,
  rewindOneBar,
  stop,
} from "../../../actions"
import { toggleRecording } from "../../../actions/toggleRecording"
import { useHistory } from "../../../hooks/useHistory"
import { useIsPlaying, usePlayerLoop } from "../../../hooks/usePlayer"
import {
  midiRecorder,
  player,
  songStore,
  synthGroup,
} from "../../../services/services"
import { useCanRecord } from "../../midi-device/hooks/useMIDIDevice"

export function useTransportPanel() {
  const canRecording = useCanRecord()
  const isPlaying = useIsPlaying()
  const { pushHistory } = useHistory()
  const loop = usePlayerLoop()

  return {
    play: () => playOrPause({ player }),
    stop: () => stop({ player }),
    rewindOneBar: () => rewindOneBar({ player, songStore }),
    fastForwardOneBar: () => fastForwardOneBar({ player, songStore }),
    toggleRecording: () =>
      toggleRecording({ player, midiRecorder, pushHistory }),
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
