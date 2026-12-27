import { css } from "@emotion/react"
import { CircularProgress, TouchButton } from "@signal-app/ui"
import MenuIcon from "mdi-react/MenuIcon"
import RedoIcon from "mdi-react/RedoIcon"
import UndoIcon from "mdi-react/UndoIcon"
import { type FC, useState } from "react"
import { useSoundFont } from "../../features/soundfont/hooks/useSoundFont"
import { useHasRedo, useHasUndo, useHistory } from "../../hooks/useHistory"
import { useIsLandscape } from "../../hooks/useIsCompact"
import { type RoutePath, useRouter } from "../../hooks/useRouter"
import { Localized } from "../../localize/useLocalization"
import { CompactMenu } from "./CompactMenu"
import { CompactToolsSlot } from "./CompactTools"
import { CompactPlayButtons } from "./CompactTransport"
import { TrackButton } from "./TrackButton"

const containerStyle = css`
  display: flex;
  align-items: center;
  flex-shrink: 0;
  height: 3rem;
  box-sizing: border-box;
  padding: 0 0.25rem;
  background: var(--color-background);
`

const titleStyle = {
  overflow: "hidden",
  textOverflow: "ellipsis",
  whiteSpace: "nowrap",
  padding: "0 0.5rem",
  fontSize: "1rem",
  fontWeight: 600,
} as const

const Title: FC<{ path: Exclude<RoutePath, "/track"> }> = ({ path }) => {
  switch (path) {
    case "/arrange":
      return <Localized name="arrange" />
    case "/tempo":
      return <Localized name="tempo" />
    case "/vertical":
      return <Localized name="vertical-view" />
  }
}

/**
 * The only bar above the editor on a phone. In landscape it also has the
 * buttons for playback, because there is no height left for a bar below.
 */
export const CompactBar: FC = () => {
  const { path } = useRouter()
  const isLandscape = useIsLandscape()
  const { undo, redo } = useHistory()
  const hasUndo = useHasUndo()
  const hasRedo = useHasRedo()
  const { isLoading: isSynthLoading } = useSoundFont()
  const [isMenuOpen, setMenuOpen] = useState(false)

  return (
    <div css={containerStyle}>
      <TouchButton data-toolbar-action="menu" onClick={() => setMenuOpen(true)}>
        <MenuIcon />
      </TouchButton>
      <CompactMenu open={isMenuOpen} onOpenChange={setMenuOpen} />

      <div style={{ display: "flex", flex: "1", minWidth: 0 }}>
        {path === "/track" ? (
          <TrackButton />
        ) : (
          <div style={titleStyle}>
            <Title path={path} />
          </div>
        )}
      </div>

      {isLandscape && <CompactToolsSlot style={{ flexShrink: 0 }} />}

      {isSynthLoading && <CircularProgress size="1rem" />}

      <TouchButton
        data-toolbar-action="undo"
        disabled={!hasUndo}
        onClick={undo}
      >
        <UndoIcon />
      </TouchButton>
      <TouchButton
        data-toolbar-action="redo"
        disabled={!hasRedo}
        onClick={redo}
      >
        <RedoIcon />
      </TouchButton>
      {isLandscape && <CompactPlayButtons />}
    </div>
  )
}
