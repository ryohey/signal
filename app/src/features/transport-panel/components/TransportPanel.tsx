import { css } from "@emotion/react"
import { CircularProgress, Tooltip } from "@signal-app/ui"
import FastForward from "mdi-react/FastForwardIcon"
import FastRewind from "mdi-react/FastRewindIcon"
import FiberManualRecord from "mdi-react/FiberManualRecordIcon"
import Loop from "mdi-react/LoopIcon"
import MetronomeIcon from "mdi-react/MetronomeIcon"
import Stop from "mdi-react/StopIcon"
import type { FC } from "react"
import { UpdateButton } from "../../../components/Update/UpdateButton"
import { Localized } from "../../../localize/useLocalization"
import { useSoundFont } from "../../soundfont/hooks/useSoundFont"
import { useCurrentMBTTime } from "../hooks/useCurrentMBTTime"
import { useIsMetronomeEnabled } from "../hooks/useIsMetronomeEnabled"
import { useIsRecording } from "../hooks/useIsRecording"
import { useTransportPanel } from "../hooks/useTransportPanel"
import { CircleButton } from "./CircleButton"
import { PlayButton } from "./PlayButton"
import { TempoForm } from "./TempoForm"

const recordButtonStyle = css`
  &[data-active="true"] {
    color: var(--color-record);
  }
`

const loopButtonStyle = css`
  &[data-active="true"] {
    color: var(--color-theme);
  }
`

const metronomeButtonStyle = css`
  color: var(--color-text-secondary);

  &[data-active="true"] {
    color: var(--color-theme);
  }
`

const Timestamp: FC = () => {
  const currentMBTTime = useCurrentMBTTime()
  return (
    <div
      style={{
        fontFamily: "var(--font-mono)",
        fontSize: "0.9rem",
        color: "var(--color-text-secondary)",
      }}
    >
      {currentMBTTime}
    </div>
  )
}

const toolbarSeparatorStyle = {
  background: "var(--color-divider)",
  margin: "0.4em 1em",
  width: 1,
  height: "1rem",
} as const

export const TransportPanel: FC = () => {
  const {
    rewindOneBar,
    fastForwardOneBar,
    stop,
    play,
    isPlaying,
    toggleRecording,
    toggleEnableLoop,
    toggleMetronome,
    isLoopEnabled,
    isLoopActive,
    canRecording,
  } = useTransportPanel()
  const isRecording = useIsRecording()
  const isMetronomeEnabled = useIsMetronomeEnabled()
  const { isLoading: isSynthLoading } = useSoundFont()

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "0.25rem 1rem",
        background: "var(--color-background)",
        borderTop: "1px solid var(--color-divider)",
        height: "3rem",
        boxSizing: "border-box",
        position: "relative",
      }}
    >
      <Tooltip title={<Localized name="rewind" />} side="top">
        <CircleButton onMouseDown={rewindOneBar}>
          <FastRewind />
        </CircleButton>
      </Tooltip>

      <Tooltip title={<Localized name="stop" />} side="top">
        <CircleButton onMouseDown={stop}>
          <Stop />
        </CircleButton>
      </Tooltip>

      <PlayButton onMouseDown={play} isPlaying={isPlaying} />

      {canRecording && (
        <Tooltip title={<Localized name="record" />} side="top">
          <CircleButton
            css={recordButtonStyle}
            onMouseDown={toggleRecording}
            data-active={isRecording}
          >
            <FiberManualRecord />
          </CircleButton>
        </Tooltip>
      )}

      <Tooltip title={<Localized name="fast-forward" />} side="top">
        <CircleButton onMouseDown={fastForwardOneBar}>
          <FastForward />
        </CircleButton>
      </Tooltip>

      {isLoopEnabled && (
        <CircleButton
          css={loopButtonStyle}
          onMouseDown={toggleEnableLoop}
          data-active={isLoopActive}
        >
          <Loop />
        </CircleButton>
      )}

      <div style={toolbarSeparatorStyle} />

      <CircleButton
        css={metronomeButtonStyle}
        onMouseDown={toggleMetronome}
        data-active={isMetronomeEnabled}
      >
        <MetronomeIcon />
      </CircleButton>

      <TempoForm />

      <div style={toolbarSeparatorStyle} />

      <Timestamp />

      <div
        style={{
          position: "absolute",
          right: "0.5rem",
          display: "flex",
          alignItems: "center",
        }}
      >
        {isSynthLoading && <CircularProgress size="1rem" />}
        <UpdateButton />
      </div>
    </div>
  )
}
