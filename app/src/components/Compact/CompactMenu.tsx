import { css } from "@emotion/react"
import { MenuDivider, MenuItem, Sheet } from "@signal-app/ui"
import RefreshIcon from "mdi-react/RefreshIcon"
import { type FC, Fragment, type ReactNode } from "react"
import { useExportSong } from "../../features/export/hooks/useExport"
import { useApplyUpdate } from "../../hooks/useApplyUpdate"
import { useAuth } from "../../hooks/useAuth"
import { useIsLandscape } from "../../hooks/useIsCompact"
import { useRootView } from "../../hooks/useRootView"
import { type RoutePath, useRouter } from "../../hooks/useRouter"
import { useSongSelector } from "../../hooks/useSongSelector"
import ArrangeIcon from "../../images/icons/arrange.svg"
import PianoIcon from "../../images/icons/piano.svg"
import TempoIcon from "../../images/icons/tempo.svg"
import VerticalViewIcon from "../../images/icons/vertical-view.svg"
import { Localized } from "../../localize/useLocalization"
import { AccountMenu } from "../Navigation/AccountMenu"
import { useEditMenuChildren } from "../Navigation/EditMenuPortal"
import { SongFileMenu } from "../Navigation/SongFileMenu"
import { CompactTransport } from "./CompactTransport"

const screenButtonStyle = css`
  -webkit-appearance: none;
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.35rem;
  padding: 0.6rem 0.1rem;
  border: none;
  border-radius: 0.6rem;
  font-family: inherit;
  font-size: 0.6875rem;
  white-space: nowrap;
  color: var(--color-text-secondary);
  background: var(--color-background-secondary);

  svg {
    width: 1.5rem;
    height: 1.5rem;
    fill: currentColor;
  }

  &[data-selected="true"] {
    color: var(--color-on-surface);
    background: var(--color-theme);
  }
`

const ScreenSelector: FC<{ onSelect: () => void }> = ({ onSelect }) => {
  const { path, setPath } = useRouter()

  const renderButton = (to: RoutePath, icon: ReactNode, name: ReactNode) => (
    <button
      type="button"
      css={screenButtonStyle}
      data-selected={path === to}
      onClick={() => {
        setPath(to)
        onSelect()
      }}
    >
      {icon}
      {name}
    </button>
  )

  return (
    <div style={{ display: "flex", gap: "0.5rem", padding: "0 1rem 0.5rem" }}>
      {renderButton(
        "/track",
        <PianoIcon viewBox="0 0 128 128" />,
        <Localized name="piano-roll" />,
      )}
      {renderButton(
        "/arrange",
        <ArrangeIcon viewBox="0 0 128 128" />,
        <Localized name="arrange" />,
      )}
      {renderButton(
        "/tempo",
        <TempoIcon viewBox="0 0 128 128" />,
        <Localized name="tempo" />,
      )}
      {renderButton(
        "/vertical",
        <VerticalViewIcon viewBox="0 0 128 128" />,
        <Localized name="vertical-view" />,
      )}
    </div>
  )
}

const ExportItem: FC<{ format: "WAV" | "MP3" }> = ({ format }) => {
  const exportSong = useExportSong()
  return (
    <MenuItem onClick={() => exportSong(format)}>
      <Localized name="export" />
      <span style={{ marginLeft: "0.5em" }}>{format}</span>
    </MenuItem>
  )
}

/** What the navigation has on a larger screen. */
export const CompactMenu: FC<{
  open: boolean
  onOpenChange: (open: boolean) => void
  updateAvailable: boolean
}> = ({ open, onOpenChange, updateAvailable }) => {
  const { apply, disabled } = useApplyUpdate()
  const songName = useSongSelector((song) => song.name)
  const { account } = useAuth()
  const { setOpenSettingDialog, setOpenSignInDialog } = useRootView()
  const isLandscape = useIsLandscape()
  const editItems = useEditMenuChildren("compact")

  return (
    <Sheet
      open={open}
      onOpenChange={onOpenChange}
      title={
        songName.length > 0 ? songName : <Localized name="untitled-song" />
      }
    >
      <ScreenSelector onSelect={() => onOpenChange(false)} />
      {updateAvailable && (
        <MenuItem onClick={apply} disabled={disabled}>
          <RefreshIcon
            size={20}
            style={{
              marginRight: "0.5rem",
              color: disabled ? "inherit" : "var(--color-theme)",
            }}
          />
          <Localized name="reload-update" />
        </MenuItem>
      )}
      {/* The bar only has room for a part of the playback buttons there */}
      {isLandscape && <CompactTransport />}
      {editItems.map(({ id, children }) => (
        <Fragment key={id}>
          <MenuDivider />
          {children}
        </Fragment>
      ))}
      <MenuDivider />
      <SongFileMenu />
      <MenuDivider />
      <ExportItem format="WAV" />
      <ExportItem format="MP3" />
      <MenuDivider />
      <MenuItem onClick={() => window.open("/home", "_blank", "noopener")}>
        <Localized name="community" />
      </MenuItem>
      <MenuItem onClick={() => setOpenSettingDialog(true)}>
        <Localized name="settings" />
      </MenuItem>
      <MenuDivider />
      {account === null ? (
        <MenuItem onClick={() => setOpenSignInDialog(true)}>
          <Localized name="sign-in" />
        </MenuItem>
      ) : (
        <AccountMenu accountId={account.id} />
      )}
    </Sheet>
  )
}
