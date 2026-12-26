import styled from "@emotion/styled"
import { Menu, MenuItem, Slider, Toolbar, ToolbarButton } from "@signal-app/ui"
import ArrowDropDown from "mdi-react/ArrowDropDownIcon"
import Magnify from "mdi-react/MagnifyIcon"
import type { FC } from "react"
import { Localized } from "../../../localize/useLocalization"
import { TrackName } from "../../track-list/components/TrackName"
import { useVerticalNoteColors } from "../hooks/useVerticalNoteColors"
import { useVerticalTracks } from "../hooks/useVerticalTracks"
import {
  MAX_PIXELS_PER_QUARTER,
  MIN_PIXELS_PER_QUARTER,
  useShownTrackId,
  useVerticalZoom,
} from "../hooks/useVerticalView"

const Title = styled.span`
  font-weight: bold;
  margin-right: 2em;
  font-size: 1rem;
  margin-left: 0.5rem;
  white-space: nowrap;
`

const FlexibleSpacer = styled.div`
  flex-grow: 1;
`

const TrackColorMark = styled.span`
  width: 0.7rem;
  height: 0.7rem;
  border-radius: 999px;
  margin-right: 0.5rem;
  flex-shrink: 0;
`

const Zoom = styled.div`
  display: flex;
  align-items: center;
  width: 9rem;
  margin-left: 1rem;
  color: var(--color-text-secondary);

  > svg {
    width: 1.2rem;
    flex-shrink: 0;
    margin-right: 0.5rem;
  }
`

const TrackSelector: FC = () => {
  const tracks = useVerticalTracks()
  const getColors = useVerticalNoteColors()
  const { shownTrackId, setShownTrackId } = useShownTrackId()

  const items = tracks.map((track, i) => ({
    id: track.id,
    content: (
      <>
        <TrackColorMark style={{ background: getColors(track, i).whiteKey }} />
        <TrackName trackId={track.id} />
      </>
    ),
  }))

  return (
    <Menu
      trigger={
        <ToolbarButton>
          {items.find(({ id }) => id === shownTrackId)?.content ?? (
            <Localized name="all-tracks" />
          )}
          <ArrowDropDown style={{ width: "1.2rem", marginRight: "-0.3rem" }} />
        </ToolbarButton>
      }
    >
      <MenuItem onClick={() => setShownTrackId(null)}>
        <Localized name="all-tracks" />
      </MenuItem>
      {items.map(({ id, content }) => (
        <MenuItem key={id} onClick={() => setShownTrackId(id)}>
          {content}
        </MenuItem>
      ))}
    </Menu>
  )
}

const ZoomSlider: FC = () => {
  const { pixelsPerQuarter, setPixelsPerQuarter } = useVerticalZoom()
  return (
    <Zoom>
      <Magnify />
      {/* Every step of the slider is the same ratio */}
      <Slider
        value={Math.log2(pixelsPerQuarter)}
        onChange={(value) => setPixelsPerQuarter(2 ** value)}
        min={Math.log2(MIN_PIXELS_PER_QUARTER)}
        max={Math.log2(MAX_PIXELS_PER_QUARTER)}
        step={0.01}
      />
    </Zoom>
  )
}

export const VerticalViewToolbar: FC = () => (
  <Toolbar>
    <Title>
      <Localized name="vertical-view" />
    </Title>
    <FlexibleSpacer />
    <TrackSelector />
    <ZoomSlider />
  </Toolbar>
)
