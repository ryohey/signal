import { css } from "@emotion/react"
import { isRunningInElectron } from "@signal-app/core"
import { Tooltip } from "@signal-app/ui"
import HeadphonesIcon from "mdi-react/HeadphonesIcon"
import type { FC, MouseEvent } from "react"
import { getPlatform } from "../../helpers/platform"
import { useRootView } from "../../hooks/useRootView"
import { useRouter } from "../../hooks/useRouter"
import ArrangeIcon from "../../images/icons/arrange.svg"
import DiscordIcon from "../../images/icons/discord.svg"
import HelpIcon from "../../images/icons/help.svg"
import PianoIcon from "../../images/icons/piano.svg"
import SettingsIcon from "../../images/icons/settings.svg"
import TempoIcon from "../../images/icons/tempo.svg"
import VerticalViewIcon from "../../images/icons/vertical-view.svg"
import { envString } from "../../localize/envString"
import { Localized, useLocalization } from "../../localize/useLocalization"
import { EditMenuButton } from "./EditMenuButton"
import { FileMenuButton } from "./FileMenuButton"
import { IconStyle, SecondaryTabTitle, Tab, TabTitle, tabStyle } from "./Tab"
import { UserButton } from "./UserButton"

const containerStyle = css`
  display: flex;
  flex-direction: row;
  background: var(--color-background-dark);
  height: 3rem;
  flex-shrink: 0;
  -webkit-app-region: drag;
`

export const Navigation: FC = () => {
  const { setOpenSettingDialog, setOpenHelpDialog } = useRootView()
  const { path, setPath } = useRouter()
  const localized = useLocalization()

  const onClickPianoRollTab = (e: MouseEvent) => {
    e.preventDefault()
    setPath("/track")
  }

  const onClickArrangeTab = (e: MouseEvent) => {
    e.preventDefault()
    setPath("/arrange")
  }

  const onClickTempoTab = (e: MouseEvent) => {
    e.preventDefault()
    setPath("/tempo")
  }

  const onClickVerticalViewTab = (e: MouseEvent) => {
    e.preventDefault()
    setPath("/vertical")
  }

  const onClickSettings = (e: MouseEvent) => {
    e.preventDefault()
    setOpenSettingDialog(true)
  }

  const onClickHelp = (e: MouseEvent) => {
    e.preventDefault()
    setOpenHelpDialog(true)
  }

  return (
    <div
      css={containerStyle}
      style={{
        paddingLeft:
          isRunningInElectron() && getPlatform() === "macOS" ? 76 : undefined,
      }}
    >
      {!isRunningInElectron() && <FileMenuButton />}
      {!isRunningInElectron() && <EditMenuButton />}

      <Tooltip
        title={
          <>
            <Localized name="switch-tab" /> [{envString.cmdOrCtrl}+1]
          </>
        }
        delayDuration={500}
      >
        <Tab
          className={path === "/track" ? "active" : undefined}
          onMouseDown={onClickPianoRollTab}
        >
          <PianoIcon style={IconStyle} viewBox="0 0 128 128" />
          <TabTitle>
            <Localized name="piano-roll" />
          </TabTitle>
        </Tab>
      </Tooltip>

      <Tooltip
        title={
          <>
            <Localized name="switch-tab" /> [{envString.cmdOrCtrl}+2]
          </>
        }
        delayDuration={500}
      >
        <Tab
          className={path === "/arrange" ? "active" : undefined}
          onMouseDown={onClickArrangeTab}
        >
          <ArrangeIcon style={IconStyle} viewBox="0 0 128 128" />
          <TabTitle>
            <Localized name="arrange" />
          </TabTitle>
        </Tab>
      </Tooltip>

      <Tooltip
        title={
          <>
            <Localized name="switch-tab" /> [{envString.cmdOrCtrl}+3]
          </>
        }
        delayDuration={500}
      >
        <Tab
          className={path === "/tempo" ? "active" : undefined}
          onMouseDown={onClickTempoTab}
        >
          <TempoIcon style={IconStyle} viewBox="0 0 128 128" />
          <TabTitle>
            <Localized name="tempo" />
          </TabTitle>
        </Tab>
      </Tooltip>

      <div style={{ flexGrow: "1" }} />

      <Tab
        className={path === "/vertical" ? "active" : undefined}
        onMouseDown={onClickVerticalViewTab}
      >
        <VerticalViewIcon style={IconStyle} viewBox="0 0 128 128" />
        <TabTitle>
          <Localized name="vertical-view" />
        </TabTitle>
      </Tab>

      {!isRunningInElectron() && (
        <>
          <a
            css={tabStyle}
            style={{ textDecoration: "none" }}
            href="/home"
            target="_blank"
            rel="noopener"
            title={localized.community}
          >
            <HeadphonesIcon style={IconStyle} />
            <SecondaryTabTitle>
              <Localized name="community" />
            </SecondaryTabTitle>
          </a>

          <Tab onClick={onClickSettings} title={localized.settings}>
            <SettingsIcon style={IconStyle} viewBox="0 0 128 128" />
            <SecondaryTabTitle>
              <Localized name="settings" />
            </SecondaryTabTitle>
          </Tab>

          <Tab onClick={onClickHelp} title={localized.help}>
            <HelpIcon style={IconStyle} viewBox="0 0 128 128" />
            <SecondaryTabTitle>
              <Localized name="help" />
            </SecondaryTabTitle>
          </Tab>

          <a
            css={tabStyle}
            style={{ textDecoration: "none" }}
            href="https://discord.gg/XQxzNdDJse"
            target="_blank"
            rel="noreferrer"
            title="Discord"
          >
            <DiscordIcon style={IconStyle} viewBox="0 0 128 128" />
            <SecondaryTabTitle>Discord</SecondaryTabTitle>
          </a>
        </>
      )}

      <UserButton />
    </div>
  )
}
