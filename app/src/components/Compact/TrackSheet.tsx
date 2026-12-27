import { css } from "@emotion/react"
import { Sheet } from "@signal-app/ui"
import type { FC } from "react"
import { InstrumentButton } from "../../features/piano-roll/components/toolbar/InstrumentButton"
import { PanSlider } from "../../features/piano-roll/components/toolbar/PanSlider"
import { VolumeSlider } from "../../features/piano-roll/components/toolbar/VolumeSlider"
import { usePianoRoll } from "../../features/piano-roll/hooks/usePianoRoll"
import { TrackList } from "../../features/track-list/components/TrackList"
import { TrackName } from "../../features/track-list/components/TrackName"

const mixerStyle = css`
  padding-bottom: 0.5rem;
  border-bottom: 1px solid var(--color-divider);

  [role="slider"] {
    width: 1.25rem;
    height: 1.25rem;
  }
`

/** The settings of the selected track, and the list to select another one. */
export const TrackSheet: FC<{
  open: boolean
  onOpenChange: (open: boolean) => void
}> = ({ open, onOpenChange }) => {
  const { selectedTrackId } = usePianoRoll()
  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      title={<TrackName trackId={selectedTrackId} />}
    >
      <div css={mixerStyle}>
        <div style={{ display: "flex", padding: "0 1rem 0.5rem" }}>
          <InstrumentButton />
        </div>
        <div style={{ display: "flex" }}>
          <VolumeSlider />
          <PanSlider />
        </div>
      </div>
      <TrackList onSelectTrack={() => onOpenChange(false)} />
    </Sheet>
  )
}
