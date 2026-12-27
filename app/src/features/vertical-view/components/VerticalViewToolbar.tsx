import { css } from "@emotion/react"
import { Menu, MenuItem, Slider, Toolbar, ToolbarButton } from "@signal-app/ui"
import ArrowDropDown from "mdi-react/ArrowDropDownIcon"
import Magnify from "mdi-react/MagnifyIcon"
import type { FC } from "react"
import { CompactTools } from "../../../components/Compact/CompactTools"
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

const zoomStyle = css`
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
        <span
          style={{
            width: "0.7rem",
            height: "0.7rem",
            borderRadius: 999,
            marginRight: "0.5rem",
            flexShrink: 0,
            background: getColors(track, i).whiteKey,
          }}
        />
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
    <div css={zoomStyle}>
      <Magnify />
      {/* Every step of the slider is the same ratio */}
      <Slider
        value={Math.log2(pixelsPerQuarter)}
        onChange={(value) => setPixelsPerQuarter(2 ** value)}
        min={Math.log2(MIN_PIXELS_PER_QUARTER)}
        max={Math.log2(MAX_PIXELS_PER_QUARTER)}
        step={0.01}
      />
    </div>
  )
}

/** The bar of a phone already has the name of the screen. */
export const VerticalViewCompactTools: FC = () => (
  <CompactTools>
    <TrackSelector />
    <ZoomSlider />
  </CompactTools>
)

export const VerticalViewToolbar: FC = () => (
  <Toolbar>
    <span
      style={{
        fontWeight: "bold",
        marginRight: "2em",
        fontSize: "1rem",
        marginLeft: "0.5rem",
        whiteSpace: "nowrap",
      }}
    >
      <Localized name="vertical-view" />
    </span>
    <div style={{ flexGrow: "1" }} />
    <TrackSelector />
    <ZoomSlider />
  </Toolbar>
)
