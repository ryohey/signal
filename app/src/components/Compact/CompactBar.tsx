import { css } from "@emotion/react"
import { CircularProgress, TouchButton } from "@signal-app/ui"
import MenuIcon from "mdi-react/MenuIcon"
import { type FC, useState, useSyncExternalStore } from "react"
import { useSoundFont } from "../../features/soundfont/hooks/useSoundFont"
import { getUpdate, subscribe } from "../../helpers/webUpdate"
import { useIsLandscape } from "../../hooks/useIsCompact"
import { type RoutePath, useRouter } from "../../hooks/useRouter"
import { Localized, useLocalization } from "../../localize/useLocalization"
import { CompactMenu } from "./CompactMenu"
import { CompactToolsSlot } from "./CompactTools"
import { CompactPlayButtons } from "./CompactTransport"
import { HistoryButtons } from "./HistoryButtons"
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

const updateDot = css`
  position: absolute;
  top: 0.35rem;
  right: 0.35rem;
  width: 0.55rem;
  height: 0.55rem;
  border-radius: 50%;
  background: var(--color-theme);
  box-shadow: 0 0 0 2px var(--color-background);
`

// In landscape the tools give way first, as far as they can
const nameStyle = css`
  display: flex;
  flex: 1;
  min-width: clamp(4.5rem, 100vw - 34rem, 7.5rem);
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
  const { isLoading: isSynthLoading } = useSoundFont()
  const [isMenuOpen, setMenuOpen] = useState(false)
  const updateAvailable = useSyncExternalStore(subscribe, getUpdate) !== null
  const t = useLocalization()

  return (
    <div css={containerStyle}>
      <TouchButton
        data-toolbar-action="menu"
        style={{ position: "relative" }}
        aria-label={
          updateAvailable ? `${t.menu} · ${t["update-available"]}` : t.menu
        }
        aria-expanded={isMenuOpen}
        onClick={() => setMenuOpen(true)}
      >
        <MenuIcon />
        {updateAvailable && <span css={updateDot} aria-hidden="true" />}
      </TouchButton>
      <CompactMenu
        open={isMenuOpen}
        onOpenChange={setMenuOpen}
        updateAvailable={updateAvailable}
      />

      <div css={nameStyle}>
        {path === "/track" ? (
          <TrackButton />
        ) : (
          <div style={titleStyle}>
            <Title path={path} />
          </div>
        )}
      </div>

      {isLandscape && <CompactToolsSlot style={{ minWidth: 0 }} />}

      {isSynthLoading && <CircularProgress size="1rem" />}

      <CompactToolsSlot name="view" />
      {isLandscape && <HistoryButtons />}
      {isLandscape && <CompactPlayButtons />}
    </div>
  )
}
