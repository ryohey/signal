import type { FC } from "react"
import { ArrangeEditor } from "../../features/arrange/components/ArrangeEditor"
import { CloudFileDialog } from "../../features/cloud-file/components/CloudFileDialog"
import { CloudSongUpdateNotice } from "../../features/cloud-file/components/CloudSongUpdateNotice"
import { VersionHistoryDialog } from "../../features/cloud-file/components/VersionHistoryDialog"
import { ControlSettingDialog } from "../../features/control-pane/components/dialogs/ControlSettingDialog"
import { ExportProgressDialog } from "../../features/export/components/ExportProgressDialog"
import { PianoRollEditor } from "../../features/piano-roll/components/PianoRollEditor"
import { useCompactKeyHeight } from "../../features/piano-roll/hooks/useCompactKeyHeight"
import { SettingDialog } from "../../features/setting/components/SettingDialog"
import { TempoEditor } from "../../features/tempo-editor/components/TempoEditor"
import { TransportPanel } from "../../features/transport-panel/components/TransportPanel"
import { VerticalView } from "../../features/vertical-view/components/VerticalView"
import { useKeyboardFocusFallback } from "../../hooks/useAutoFocus"
import { useDisableBrowserContextMenu } from "../../hooks/useDisableBrowserContextMenu"
import { useDisableZoom } from "../../hooks/useDisableZoom"
import { useGlobalKeyboardShortcut } from "../../hooks/useGlobalKeyboardShortcut"
import { useIsCompact } from "../../hooks/useIsCompact"
import { useRouter } from "../../hooks/useRouter"
import { BuildInfo } from "../BuildInfo"
import { CompactBar } from "../Compact/CompactBar"
import { CompactFooter } from "../Compact/CompactFooter"
import { Head } from "../Head/Head"
import { HelpDialog } from "../Help/HelpDialog"
import { EditMenuChildrenProvider } from "../Navigation/EditMenuPortal"
import { Navigation } from "../Navigation/Navigation"
import { OnBeforeUnload } from "../OnBeforeUnload/OnBeforeUnload"
import { OnInit } from "../OnInit/OnInit"
import { PublishDialog } from "../PublishDialog/PublishDialog"
import { SignInDialog } from "../SignInDialog/SignInDialog"
import { UpdateToast } from "../Update/UpdateButton"
import { DeleteAccountDialog } from "../UserSettingsDialog/DeleteAccountDialog"
import { UserSettingsDialog } from "../UserSettingsDialog/UserSettingsDialog"
import { DropZone } from "./DropZone"

const Routes: FC = () => {
  const { path } = useRouter()
  return (
    <>
      {path === "/track" && <PianoRollEditor />}
      {path === "/tempo" && <TempoEditor />}
      {path === "/arrange" && <ArrangeEditor />}
      {path === "/vertical" && <VerticalView />}
    </>
  )
}

export const RootView: FC = () => {
  const keyboardShortcutProps = useGlobalKeyboardShortcut()
  const isCompact = useIsCompact()
  useCompactKeyHeight()
  useKeyboardFocusFallback()
  useDisableZoom()
  useDisableBrowserContextMenu()

  return (
    <>
      <EditMenuChildrenProvider>
        <DropZone>
          <div
            style={{
              height: "100%",
              display: "flex",
              flexGrow: 1,
              flexDirection: "column",
              outline: "none",
            }}
            {...keyboardShortcutProps}
            // biome-ignore lint/a11y/noNoninteractiveTabindex: The editor needs focus to receive keyboard shortcuts.
            tabIndex={0}
          >
            {isCompact ? <CompactBar /> : <Navigation />}
            <div
              style={{
                height: "100%",
                display: "flex",
                flexDirection: "column",
                flexGrow: "1",
                overflow: "hidden",
              }}
            >
              <Routes />
              {isCompact ? <CompactFooter /> : <TransportPanel />}
              <BuildInfo />
              <UpdateToast />
            </div>
          </div>
        </DropZone>
      </EditMenuChildrenProvider>
      <HelpDialog />
      <ExportProgressDialog />
      <Head />
      <SignInDialog />
      <CloudFileDialog />
      <VersionHistoryDialog />
      <CloudSongUpdateNotice />
      <SettingDialog />
      <ControlSettingDialog />
      <OnInit />
      <OnBeforeUnload />
      <PublishDialog />
      <UserSettingsDialog />
      <DeleteAccountDialog />
    </>
  )
}
