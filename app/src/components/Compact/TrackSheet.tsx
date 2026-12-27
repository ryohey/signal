import type { FC } from "react"
import { InstrumentButton } from "../../features/piano-roll/components/toolbar/InstrumentButton"
import { PanSlider } from "../../features/piano-roll/components/toolbar/PanSlider"
import { VolumeSlider } from "../../features/piano-roll/components/toolbar/VolumeSlider"
import { usePianoRoll } from "../../features/piano-roll/hooks/usePianoRoll"
import { TrackList } from "../../features/track-list/components/TrackList"
import { TrackName } from "../../features/track-list/components/TrackName"
import { Sheet } from "./Sheet"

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
      <div style={{ padding: "0 1rem 0.5rem", display: "flex" }}>
        <InstrumentButton />
      </div>
      <div style={{ display: "flex", paddingBottom: "0.5rem" }}>
        <VolumeSlider />
        <PanSlider />
      </div>
      <div style={{ borderTop: "1px solid var(--color-divider)" }}>
        <TrackList />
      </div>
    </Sheet>
  )
}
