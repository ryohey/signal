import { css } from "@emotion/react"
import { TouchButton } from "@signal-app/ui"
import FastForward from "mdi-react/FastForwardIcon"
import FastRewind from "mdi-react/FastRewindIcon"
import FiberManualRecord from "mdi-react/FiberManualRecordIcon"
import Loop from "mdi-react/LoopIcon"
import MetronomeIcon from "mdi-react/MetronomeIcon"
import Pause from "mdi-react/PauseIcon"
import PlayArrow from "mdi-react/PlayArrowIcon"
import Stop from "mdi-react/StopIcon"
import type { FC } from "react"
import { TempoForm } from "../../features/transport-panel/components/TempoForm"
import { useIsMetronomeEnabled } from "../../features/transport-panel/hooks/useIsMetronomeEnabled"
import { useIsRecording } from "../../features/transport-panel/hooks/useIsRecording"
import { useTransportPanel } from "../../features/transport-panel/hooks/useTransportPanel"

const containerStyle = css`
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  height: 3.25rem;
  box-sizing: border-box;
  padding: 0 0.25rem;
  background: var(--color-background);
  border-top: 1px solid var(--color-divider);

  input {
    width: 3.5rem;
  }
`

const toggleColor = (isActive: boolean) => ({
  color: isActive ? "var(--color-theme)" : "var(--color-text-secondary)",
})

export const CompactPlayButtons: FC = () => {
  const { stop, play, isPlaying } = useTransportPanel()
  return (
    <>
      <TouchButton data-toolbar-action="stop" onClick={stop}>
        <Stop />
      </TouchButton>
      <TouchButton
        data-toolbar-action="play"
        selected
        style={{ borderRadius: 999, flexShrink: 0, margin: "0 0.25rem" }}
        onClick={play}
      >
        {isPlaying ? <Pause /> : <PlayArrow />}
      </TouchButton>
    </>
  )
}

export const CompactTransport: FC = () => {
  const {
    rewindOneBar,
    fastForwardOneBar,
    toggleRecording,
    toggleEnableLoop,
    toggleMetronome,
    isLoopEnabled,
    isLoopActive,
    canRecording,
  } = useTransportPanel()
  const isRecording = useIsRecording()
  const isMetronomeEnabled = useIsMetronomeEnabled()

  return (
    <div css={containerStyle}>
      <TouchButton
        data-toolbar-action="metronome"
        style={toggleColor(isMetronomeEnabled)}
        onClick={toggleMetronome}
      >
        <MetronomeIcon />
      </TouchButton>
      {isLoopEnabled && (
        <TouchButton
          data-toolbar-action="loop"
          style={toggleColor(isLoopActive)}
          onClick={toggleEnableLoop}
        >
          <Loop />
        </TouchButton>
      )}
      <TouchButton data-toolbar-action="rewind" onClick={rewindOneBar}>
        <FastRewind />
      </TouchButton>
      <CompactPlayButtons />
      {canRecording && (
        <TouchButton
          data-toolbar-action="record"
          style={isRecording ? { color: "var(--color-record)" } : {}}
          onClick={toggleRecording}
        >
          <FiberManualRecord />
        </TouchButton>
      )}
      <TouchButton
        data-toolbar-action="fastForward"
        onClick={fastForwardOneBar}
      >
        <FastForward />
      </TouchButton>
      <TempoForm />
    </div>
  )
}
