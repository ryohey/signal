import styled from "@emotion/styled"
import { isRunningInElectron } from "@signal-app/core"
import { Tooltip } from "@signal-app/ui"
import type { CSSProperties, FC, MouseEvent } from "react"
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
import { Localized } from "../../localize/useLocalization"
import { EditMenuButton } from "./EditMenuButton"
import { FileMenuButton } from "./FileMenuButton"
import { UserButton } from "./UserButton"

const Container = styled.div`
  display: flex;
  flex-direction: row;
  background: var(--color-background-dark);
  height: 3rem;
  flex-shrink: 0;
  -webkit-app-region: drag;
  padding: ${() => {
    if (isRunningInElectron()) {
      const platform = getPlatform()
      switch (platform) {
        case "Windows":
          return "0 0 0 0"
        case "macOS":
          return "0 0 0 76px"
      }
    }
    return undefined
  }};
`

export const Tab = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center; 
  padding: 0.5rem 1rem;
  font-size: 0.75rem;
  border-top: solid 0.1rem transparent;
  color: var(--color-text-secondary);
  cursor: pointer;
  -webkit-app-region: none;

  &.active {
    color: var(--color-text);
    background: var(--color-background);
    border-top-color: var(--color-theme);
  }

  &:hover {
    background: var(--color-highlight);
  }

  a {
    color: inherit;
    text-decoration: none;
  }
}
`

export const TabTitle = styled.span`
  margin-left: 0.5rem;

  @media (max-width: 850px) {
    display: none;
  }
`

const FlexibleSpacer = styled.div`
  flex-grow: 1;
`

export const IconStyle: CSSProperties = {
  width: "1.3rem",
  height: "1.3rem",
  fill: "currentColor",
}

export const Navigation: FC = () => {
  const { setOpenSettingDialog, setOpenHelpDialog } = useRootView()
  const { path, setPath } = useRouter()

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
    <Container>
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

      <FlexibleSpacer />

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
          <Tab onClick={onClickSettings}>
            <SettingsIcon style={IconStyle} viewBox="0 0 128 128" />
            <TabTitle>
              <Localized name="settings" />
            </TabTitle>
          </Tab>

          <Tab onClick={onClickHelp}>
            <HelpIcon style={IconStyle} viewBox="0 0 128 128" />
            <TabTitle>
              <Localized name="help" />
            </TabTitle>
          </Tab>

          <Tab>
            <DiscordIcon style={IconStyle} viewBox="0 0 128 128" />
            <TabTitle>
              <a
                href="https://discord.gg/XQxzNdDJse"
                target="_blank"
                rel="noreferrer"
              >
                Discord
              </a>
            </TabTitle>
          </Tab>
        </>
      )}

      <UserButton />
    </Container>
  )
}
