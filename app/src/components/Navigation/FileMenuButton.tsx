import { useTheme } from "@emotion/react"
import { Menu, MenuDivider, MenuItem, SubMenu } from "@signal-app/ui"
import ChevronRight from "mdi-react/ChevronRightIcon"
import KeyboardArrowDown from "mdi-react/KeyboardArrowDownIcon"
import type { FC } from "react"
import { useExportSong } from "../../features/export/hooks/useExport"
import { Localized } from "../../localize/useLocalization"
import { SongFileMenu } from "./SongFileMenu"
import { Tab } from "./Tab"

export const FileMenuButton: FC = () => {
  const exportSong = useExportSong()
  const theme = useTheme()

  return (
    <Menu
      trigger={
        <Tab id="tab-file">
          <span style={{ marginLeft: "0.25rem" }}>
            <Localized name="file" />
          </span>
          <KeyboardArrowDown style={{ width: "1rem", marginLeft: "0.25rem" }} />
        </Tab>
      }
    >
      <SongFileMenu />

      <MenuDivider />

      <SubMenu
        trigger={
          <MenuItem>
            <Localized name="export" />
            <ChevronRight
              style={{ marginLeft: "auto", fill: theme.tertiaryTextColor }}
            />
          </MenuItem>
        }
      >
        <MenuItem onClick={() => exportSong("WAV")}>WAV</MenuItem>
        <MenuItem onClick={() => exportSong("MP3")}>MP3</MenuItem>
      </SubMenu>
    </Menu>
  )
}
