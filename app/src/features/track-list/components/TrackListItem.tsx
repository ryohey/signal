import { css, keyframes } from "@emotion/react"
import { type TrackId, trackColorToCSSColor } from "@signal-app/core"
import Headset from "mdi-react/HeadphonesIcon"
import Layers from "mdi-react/LayersIcon"
import VolumeUp from "mdi-react/VolumeHighIcon"
import VolumeOff from "mdi-react/VolumeOffIcon"
import React, { type FC, type MouseEventHandler, useRef, useState } from "react"
import { useSelectTrack } from "../../../actions"
import { InstrumentIcon } from "../../../components/InstrumentIcon"
import { useContextMenu } from "../../../hooks/useContextMenu"
import { useIsCompact } from "../../../hooks/useIsCompact"
import { useRouter } from "../../../hooks/useRouter"
import { useToggleGhostTrack } from "../../../hooks/useToggleGhostTrack"
import {
  useToggleTrackMute,
  useToggleTrackSolo,
  useTrackMute,
} from "../../../hooks/useTrackMute"
import { useTrackPatch } from "../../../hooks/useTrackPatch"
import { useTrackSelector } from "../../../hooks/useTrackSelector"
import { TrackMute } from "../../../trackMute/TrackMute"
import { InstrumentBrowser } from "../../instrument-browser"
import { usePianoRoll } from "../../piano-roll/hooks/usePianoRoll"
import { useMIDIActivity } from "../hooks/useMIDIActivity"
import { useToggleAllGhostTracks } from "../hooks/useToggleAllGhostTracks"
import { InstrumentName } from "./InstrumentName"
import { TrackDialog } from "./TrackDialog"
import { TrackListContextMenu } from "./TrackListContextMenu"
import { TrackMenuButton } from "./TrackMenuButton"
import { TrackName } from "./TrackName"

export type TrackListItemProps = {
  trackId: TrackId
  onSelect?: (() => void) | undefined
}

const containerStyle = css`
  position: relative;
  background-color: transparent;
  border: 1px solid;
  border-color: transparent;
  display: flex;
  align-items: center;
  padding: 0.5rem 0.5rem;
  border-radius: 0.5rem;
  margin: 0.5rem;
  outline: none;

  &:hover {
    background: var(--color-highlight);
  }

  &[data-selected="true"] {
    background-color: var(--color-highlight);
    border-color: var(--color-divider);
  }
`

const nameStyle = css`
  font-weight: 600;
  color: var(--color-text-secondary);
  padding-right: 0.5em;
  font-size: 0.875rem;
  text-overflow: ellipsis;
  white-space: nowrap;

  &[data-selected="true"] {
    color: var(--color-text);
  }
`

const channelNameStyle = css`
  flex-shrink: 0;
  color: var(--color-text-secondary);
  font-size: 0.625rem;
  display: flex;
  align-items: center;
  border: 1px solid var(--color-divider);
  padding: 0 0.25rem;
  cursor: pointer;
  height: 1.25rem;
  margin-left: 0.25rem;

  &:hover {
    background: var(--color-highlight);
  }
`

const iconStyle = css`
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
  width: 2.6rem;
  height: 2.6rem;
  border-radius: 1.3rem;
  margin-right: 0.5rem;
  flex-shrink: 0;
  background: var(--color-background-secondary);
  border: 2px solid;
  box-sizing: border-box;

  &[data-selected="true"] {
    background: var(--color-background);
  }
`

const midiPulse = keyframes`
  0% { opacity: 1; }
  100% { opacity: 0; }
`

const midiActivityDotStyle = css`
  position: absolute;
  top: 6px;
  left: 6px;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #00e676;
  opacity: 0;
  pointer-events: none;

  &[data-active="true"] {
    animation: ${midiPulse} 400ms ease-in forwards;
  }
`

const iconInnerStyle = css`
  display: flex;
  opacity: 0.5;

  &[data-selected="true"] {
    opacity: 1;
  }
`

const controlButtonStyle = css`
  width: 1.9rem;
  height: 1.9rem;
  margin-right: 0.25rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 999px;
  color: var(--color-text-secondary);
  cursor: pointer;
  outline: none;

  &:hover {
    background: var(--color-highlight);
  }

  svg {
    width: 1.1rem;
    height: 1.1rem;
  }

  &[data-compact="true"] {
    width: 2.75rem;
    height: 2.75rem;
    margin: 0;
  }

  &[data-active="true"] {
    color: var(--color-text);
  }
`

const _TrackListItem: FC<TrackListItemProps> = ({ trackId, onSelect }) => {
  "use memo"
  const isCompact = useIsCompact()
  const { selectedTrackId, notGhostTrackIds } = usePianoRoll()
  const channel = useTrackSelector(trackId, (track) => track.channel)
  const isConductorTrack =
    useTrackSelector(trackId, (track) => track.isConductorTrack) ?? false
  const isRhythmTrack =
    useTrackSelector(trackId, (track) => track.isRhythmTrack) ?? false
  const trackColor = useTrackSelector(trackId, (track) => track.color)
  const { programNumber, bankMSB, bankLSB } = useTrackPatch(trackId)
  const { trackMute } = useTrackMute()
  const isMuted = TrackMute.isMuted(trackId)(trackMute)
  const isSolo = TrackMute.isSolo(trackId)(trackMute)
  const { setPath } = useRouter()
  const toggleMuteTrack = useToggleTrackMute()
  const toggleSoloTrack = useToggleTrackSolo()
  const toggleGhostTrack = useToggleGhostTrack()
  const toggleAllGhostTracks = useToggleAllGhostTracks()
  const selectTrack = useSelectTrack()

  const selected = trackId === selectedTrackId
  const ghostTrack = !notGhostTrackIds.has(trackId)
  const { onContextMenu, menuProps } = useContextMenu()
  const [isDialogOpened, setDialogOpened] = useState(false)
  const [isInstrumentBrowserOpen, setInstrumentBrowserOpen] = useState(false)

  const onDoubleClickIcon = () => {
    if (isConductorTrack) {
      return
    }
    setInstrumentBrowserOpen(true)
  }

  const onClickMute: MouseEventHandler = (e) => {
    e.stopPropagation()
    toggleMuteTrack(trackId)
  }

  const onClickSolo: MouseEventHandler = (e) => {
    e.stopPropagation()
    toggleSoloTrack(trackId)
  }

  const onClickGhostTrack: MouseEventHandler = (e) => {
    e.stopPropagation()
    if (e.nativeEvent.altKey) {
      toggleAllGhostTracks()
    } else {
      toggleGhostTrack(trackId)
    }
  }

  const onSelectTrack = () => {
    setPath("/track")
    selectTrack(trackId)
    onSelect?.()
  }

  const onClickChannel = () => {
    setDialogOpened(true)
  }

  const midiIndicatorRef = useRef<HTMLDivElement>(null)

  const onActivity = () => {
    const el = midiIndicatorRef.current
    if (!el) {
      return
    }
    // Restart the CSS animation by removing the data-active attribute,
    // forcing a reflow, then re-adding it.
    // Use a method call for the reflow: React Compiler drops unused property
    // reads such as `void el.offsetWidth`.
    el.removeAttribute("data-active")
    el.getBoundingClientRect()
    el.setAttribute("data-active", "true")
  }

  useMIDIActivity(trackId, onActivity)

  const color =
    trackColor !== undefined ? trackColorToCSSColor(trackColor) : "transparent"

  return (
    <>
      <div
        css={containerStyle}
        data-selected={selected}
        onMouseDown={onSelectTrack}
        // The list is in a dialog there, which blocks a menu outside of it
        onContextMenu={isCompact ? undefined : onContextMenu}
        tabIndex={-1}
      >
        <div css={midiActivityDotStyle} ref={midiIndicatorRef} />
        <div
          css={iconStyle}
          data-selected={selected}
          style={{
            borderColor: color,
          }}
          onDoubleClick={onDoubleClickIcon}
        >
          <div css={iconInnerStyle} data-selected={selected}>
            <InstrumentIcon
              size={20}
              isRhythmTrack={isRhythmTrack}
              programNumber={programNumber}
            />
          </div>
        </div>
        <div>
          <div
            style={{
              display: "flex",
              paddingBottom: "0.3em",
              alignItems: "baseline",
            }}
          >
            <div css={nameStyle} data-selected={selected}>
              <TrackName trackId={trackId} />
            </div>
            <div
              style={{
                color: "var(--color-text-secondary)",
                fontSize: "0.75rem",
                overflow: "hidden",
                whiteSpace: "nowrap",
                textOverflow: "ellipsis",
              }}
            >
              <InstrumentName
                programNumber={programNumber}
                bankMSB={bankMSB}
                bankLSB={bankLSB}
                isRhythmTrack={isRhythmTrack}
              />
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center" }}>
            <div
              css={controlButtonStyle}
              data-compact={isCompact}
              data-active={isSolo}
              onMouseDown={onClickSolo}
              tabIndex={-1}
            >
              <Headset />
            </div>
            <div
              css={controlButtonStyle}
              data-compact={isCompact}
              data-active={isMuted}
              onMouseDown={onClickMute}
              tabIndex={-1}
            >
              {isMuted ? <VolumeOff /> : <VolumeUp />}
            </div>
            <div
              css={controlButtonStyle}
              data-compact={isCompact}
              data-active={ghostTrack}
              onMouseDown={onClickGhostTrack}
              tabIndex={-1}
            >
              <Layers />
            </div>
            {channel !== undefined && !isCompact && (
              <div css={channelNameStyle} onMouseDown={onClickChannel}>
                {`CH ${channel + 1}`}
              </div>
            )}
          </div>
        </div>
        {isCompact && <TrackMenuButton trackId={trackId} />}
      </div>
      <TrackListContextMenu {...menuProps} trackId={trackId} />
      <TrackDialog
        trackId={trackId}
        open={isDialogOpened}
        onClose={() => setDialogOpened(false)}
      />
      <InstrumentBrowser
        isOpen={isInstrumentBrowserOpen}
        onOpenChange={setInstrumentBrowserOpen}
        trackId={trackId}
        showInsertButton={true}
      />
    </>
  )
}

export const TrackListItem = React.memo(_TrackListItem)
