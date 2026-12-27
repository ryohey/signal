import { css } from "@emotion/react"
import { MenuDivider, MenuItem } from "@signal-app/ui"
import type { FC, ReactNode } from "react"
import { hasFSAccess } from "../../actions/file"
import { useExportSong } from "../../features/export/hooks/useExport"
import { useAuth } from "../../hooks/useAuth"
import { useRootView } from "../../hooks/useRootView"
import { type RoutePath, useRouter } from "../../hooks/useRouter"
import ArrangeIcon from "../../images/icons/arrange.svg"
import PianoIcon from "../../images/icons/piano.svg"
import TempoIcon from "../../images/icons/tempo.svg"
import VerticalViewIcon from "../../images/icons/vertical-view.svg"
import { Localized } from "../../localize/useLocalization"
import { CloudFileMenu } from "../Navigation/CloudFileMenu"
import { FileMenu } from "../Navigation/FileMenu"
import { LegacyFileMenu } from "../Navigation/LegacyFileMenu"
import { Sheet } from "./Sheet"

const viewButtonStyle = css`
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.35rem;
  padding: 0.6rem 0.1rem;
  border-radius: 0.6rem;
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

export const MenuSheet: FC<{
  open: boolean
  onOpenChange: (open: boolean) => void
}> = ({ open, onOpenChange }) => {
  const { path, setPath } = useRouter()
  const { isLoggedIn } = useAuth()
  const { setOpenSettingDialog, setOpenHelpDialog, setOpenSignInDialog } =
    useRootView()
  const exportSong = useExportSong()

  const views: [RoutePath, ReactNode, ReactNode][] = [
    [
      "/track",
      <PianoIcon viewBox="0 0 128 128" />,
      <Localized name="piano-roll" />,
    ],
    [
      "/arrange",
      <ArrangeIcon viewBox="0 0 128 128" />,
      <Localized name="arrange" />,
    ],
    ["/tempo", <TempoIcon viewBox="0 0 128 128" />, <Localized name="tempo" />],
    [
      "/vertical",
      <VerticalViewIcon viewBox="0 0 128 128" />,
      <Localized name="vertical-view" />,
    ],
  ]

  return (
    <Sheet open={open} onOpenChange={onOpenChange} title="signal">
      <div style={{ display: "flex", gap: "0.5rem", padding: "0 1rem 0.5rem" }}>
        {views.map(([p, icon, label]) => (
          <div
            key={p}
            css={viewButtonStyle}
            data-selected={p === path}
            onClick={() => {
              setPath(p)
              onOpenChange(false)
            }}
          >
            {icon}
            {label}
          </div>
        ))}
      </div>
      {!isLoggedIn && hasFSAccess && <FileMenu />}
      {!isLoggedIn && !hasFSAccess && <LegacyFileMenu />}
      {isLoggedIn && <CloudFileMenu />}
      <MenuItem onClick={() => exportSong("MP3")}>
        <span>
          <Localized name="export" /> (MP3)
        </span>
      </MenuItem>
      <MenuDivider />
      <MenuItem onClick={() => window.open("/home")}>
        <Localized name="community" />
      </MenuItem>
      {!isLoggedIn && (
        <MenuItem onClick={() => setOpenSignInDialog(true)}>
          <Localized name="sign-in" />
        </MenuItem>
      )}
      <MenuItem onClick={() => setOpenSettingDialog(true)}>
        <Localized name="settings" />
      </MenuItem>
      <MenuItem onClick={() => setOpenHelpDialog(true)}>
        <Localized name="help" />
      </MenuItem>
    </Sheet>
  )
}
