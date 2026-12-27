import { css } from "@emotion/react"
import ArrowDownIcon from "mdi-react/MenuDownIcon"
import { type FC, useState } from "react"
import { useIsRhythmTrack } from "../../features/piano-roll/hooks/useIsRhythmTrack"
import { usePianoRoll } from "../../features/piano-roll/hooks/usePianoRoll"
import { TrackName } from "../../features/track-list/components/TrackName"
import { useTrackPatch } from "../../hooks/useTrackPatch"
import { InstrumentIcon } from "../InstrumentIcon"
import { TrackSheet } from "./TrackSheet"

const buttonStyle = css`
  -webkit-appearance: none;
  display: flex;
  align-items: center;
  gap: 0.4rem;
  min-width: 0;
  height: 2.25rem;
  padding: 0 0.25rem 0 0.75rem;
  border: none;
  border-radius: 999px;
  outline: none;
  color: var(--color-text);
  background: var(--color-background-secondary);
  font-family: inherit;
  font-size: 0.875rem;
  font-weight: 600;

  &:active {
    background: var(--color-highlight);
  }
`

const nameStyle = {
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
} as const

/** Shows the selected track and opens its settings and the track list. */
export const TrackButton: FC = () => {
  const { selectedTrackId } = usePianoRoll()
  const isRhythmTrack = useIsRhythmTrack()
  const { programNumber } = useTrackPatch(selectedTrackId)
  const [isOpen, setOpen] = useState(false)

  return (
    <>
      <button
        type="button"
        css={buttonStyle}
        data-toolbar-action="trackList"
        // Leaves the focus in the editor
        onMouseDown={(e) => e.preventDefault()}
        onClick={() => setOpen(true)}
        tabIndex={-1}
      >
        <InstrumentIcon
          programNumber={programNumber}
          isRhythmTrack={isRhythmTrack}
        />
        <span style={nameStyle}>
          <TrackName trackId={selectedTrackId} />
        </span>
        <ArrowDownIcon style={{ flexShrink: 0 }} />
      </button>
      <TrackSheet open={isOpen} onOpenChange={setOpen} />
    </>
  )
}
