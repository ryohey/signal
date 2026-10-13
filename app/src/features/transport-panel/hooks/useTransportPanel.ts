import {
  useFastForwardOneBar,
  useRewindOneBar,
  useStop,
} from "../../../actions"
import { usePlayer } from "../../../hooks/usePlayer"
import { useStores } from "../../../hooks/useStores"
import { useToggleRecording } from "../../../hooks/useToggleRecording"
import { useCanRecord } from "../../midi-device/hooks/useMIDIDevice"

export function useTransportPanel() {
  const { synthGroup } = useStores()
  const canRecording = useCanRecord()
  const { isPlaying, loop, playOrPause, toggleEnableLoop } = usePlayer()

  return {
    play: playOrPause,
    stop: useStop(),
    rewindOneBar: useRewindOneBar(),
    fastForwardOneBar: useFastForwardOneBar(),
    toggleRecording: useToggleRecording(),
    toggleEnableLoop,
    toggleMetronome: () => {
      synthGroup.setIsMetronomeEnabled(!synthGroup.isMetronomeEnabled)
    },
    isPlaying,
    isLoopEnabled: loop !== null,
    isLoopActive: loop?.enabled ?? false,
    canRecording,
  }
}
