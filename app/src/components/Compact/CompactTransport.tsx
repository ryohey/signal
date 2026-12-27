import FastForward from "mdi-react/FastForwardIcon"
import FastRewind from "mdi-react/FastRewindIcon"
import MetronomeIcon from "mdi-react/MetronomeIcon"
import Pause from "mdi-react/PauseIcon"
import PlayArrow from "mdi-react/PlayArrowIcon"
import Stop from "mdi-react/StopIcon"
import type { FC } from "react"
import { TempoForm } from "../../features/transport-panel/components/TempoForm"
import { useIsMetronomeEnabled } from "../../features/transport-panel/hooks/useIsMetronomeEnabled"
import { useTransportPanel } from "../../features/transport-panel/hooks/useTransportPanel"
import { CompactButton } from "./CompactButton"

export const CompactPlayback: FC = () => {
  const { stop, play, isPlaying } = useTransportPanel()
  return (
    <>
      <CompactButton onClick={() => stop()}>
        <Stop />
      </CompactButton>
      <CompactButton
        selected
        onClick={() => play()}
        style={{ borderRadius: 999, margin: "0 0.25rem", minWidth: "2.75rem" }}
      >
        {isPlaying ? <Pause /> : <PlayArrow />}
      </CompactButton>
    </>
  )
}

export const CompactTransport: FC = () => {
  const { rewindOneBar, fastForwardOneBar, toggleMetronome } =
    useTransportPanel()
  const isMetronomeEnabled = useIsMetronomeEnabled()
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        height: "3.25rem",
        flexShrink: 0,
        padding: "0 0.5rem",
        paddingBottom: "env(safe-area-inset-bottom)",
        background: "var(--color-background)",
        borderTop: "1px solid var(--color-divider)",
      }}
    >
      <CompactButton
        onClick={() => toggleMetronome()}
        style={{
          color: isMetronomeEnabled
            ? "var(--color-theme)"
            : "var(--color-text-secondary)",
        }}
      >
        <MetronomeIcon />
      </CompactButton>
      <div style={{ display: "flex", alignItems: "center" }}>
        <CompactButton onClick={() => rewindOneBar()}>
          <FastRewind />
        </CompactButton>
        <CompactPlayback />
        <CompactButton onClick={() => fastForwardOneBar()}>
          <FastForward />
        </CompactButton>
      </div>
      <div style={{ width: "5.5rem", overflow: "hidden" }}>
        <TempoForm />
      </div>
    </div>
  )
}
