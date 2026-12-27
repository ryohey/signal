import { css } from "@emotion/react"
import ChevronDown from "mdi-react/ChevronDownIcon"
import MenuIcon from "mdi-react/MenuIcon"
import RedoIcon from "mdi-react/RedoIcon"
import UndoIcon from "mdi-react/UndoIcon"
import { type FC, type ReactNode, useState } from "react"
import { useIsRhythmTrack } from "../../features/piano-roll/hooks/useIsRhythmTrack"
import { usePianoRoll } from "../../features/piano-roll/hooks/usePianoRoll"
import { TrackName } from "../../features/track-list/components/TrackName"
import { useHasRedo, useHasUndo, useHistory } from "../../hooks/useHistory"
import { useIsLandscape } from "../../hooks/useIsCompact"
import { useRouter } from "../../hooks/useRouter"
import { useTrackPatch } from "../../hooks/useTrackPatch"
import { Localized } from "../../localize/useLocalization"
import { InstrumentIcon } from "../InstrumentIcon"
import { CompactButton } from "./CompactButton"
import { CompactPlayback } from "./CompactTransport"
import { MenuSheet } from "./MenuSheet"
import { TrackSheet } from "./TrackSheet"

const barStyle = css`
  display: flex;
  align-items: center;
  height: 3rem;
  flex-shrink: 0;
  box-sizing: border-box;
  padding: 0 0.25rem;
  background: var(--color-background);
`

const chipStyle = css`
  display: flex;
  align-items: center;
  gap: 0.4rem;
  min-width: 0;
  height: 2.25rem;
  padding: 0 0.4rem 0 0.7rem;
  border-radius: 999px;
  background: var(--color-background-dark);
  font-weight: 600;
  font-size: 0.9375rem;
  white-space: nowrap;

  > span {
    overflow: hidden;
    text-overflow: ellipsis;
  }

  > svg:last-child {
    width: 1.2rem;
    flex-shrink: 0;
    fill: var(--color-text-secondary);
  }
`

const TrackChip: FC = () => {
  const { selectedTrackId } = usePianoRoll()
  const isRhythmTrack = useIsRhythmTrack()
  const { programNumber } = useTrackPatch(selectedTrackId)
  const [open, setOpen] = useState(false)
  return (
    <>
      <div css={chipStyle} id="track-chip" onClick={() => setOpen(true)}>
        <InstrumentIcon
          size={18}
          programNumber={programNumber}
          isRhythmTrack={isRhythmTrack}
        />
        <span>
          <TrackName trackId={selectedTrackId} />
        </span>
        <ChevronDown />
      </div>
      <TrackSheet open={open} onOpenChange={setOpen} />
    </>
  )
}

const titles = {
  "/arrange": <Localized name="arrange" />,
  "/tempo": <Localized name="tempo" />,
  "/vertical": <Localized name="vertical-view" />,
}

// The only bar above the editor. In landscape it also holds the tools and
// the playback, because height is scarce there.
export const CompactBar: FC<{ tools?: ReactNode }> = ({ tools }) => {
  const { path } = useRouter()
  const isLandscape = useIsLandscape()
  const [isMenuOpen, setMenuOpen] = useState(false)
  const { undo, redo } = useHistory()
  const hasUndo = useHasUndo()
  const hasRedo = useHasRedo()

  return (
    <div css={barStyle}>
      <CompactButton id="compact-menu" onClick={() => setMenuOpen(true)}>
        <MenuIcon />
      </CompactButton>
      <div style={{ display: "flex", flex: 1, minWidth: 0 }}>
        {path === "/track" ? (
          <TrackChip />
        ) : (
          <b style={{ paddingLeft: "0.5rem" }}>{titles[path]}</b>
        )}
      </div>
      {isLandscape && tools}
      <CompactButton onClick={() => undo()} disabled={!hasUndo}>
        <UndoIcon />
      </CompactButton>
      <CompactButton onClick={() => redo()} disabled={!hasRedo}>
        <RedoIcon />
      </CompactButton>
      {isLandscape && <CompactPlayback />}
      <MenuSheet open={isMenuOpen} onOpenChange={setMenuOpen} />
    </div>
  )
}
