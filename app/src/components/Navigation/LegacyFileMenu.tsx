import { MenuDivider, MenuItem } from "@signal-app/ui"
import type { FC } from "react"
import { useSongFile } from "../../hooks/useSongFile"
import { Localized } from "../../localize/useLocalization"

export const LegacyFileMenu: FC = () => {
  const { createNewSong, openSongLegacy, downloadSong } = useSongFile()

  return (
    <>
      <MenuItem onClick={createNewSong}>
        <Localized name="new-song" />
      </MenuItem>

      <MenuDivider />

      <MenuItem onClick={openSongLegacy}>
        <Localized name="open-song" />
      </MenuItem>

      <MenuItem onClick={downloadSong}>
        <Localized name="save-song" />
      </MenuItem>
    </>
  )
}
