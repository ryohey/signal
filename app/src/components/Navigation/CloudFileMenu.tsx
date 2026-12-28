import { MenuDivider, MenuItem } from "@signal-app/ui"
import type { FC } from "react"
import { hasFSAccess } from "../../actions/file"
import { useCloudFile } from "../../features/cloud-file/hooks/useCloudFile"
import { useRootView } from "../../hooks/useRootView"
import { useSongSelector } from "../../hooks/useSongSelector"
import { Localized } from "../../localize/useLocalization"

export const CloudFileMenu: FC = () => {
  const { setOpenVersionHistory } = useRootView()
  const isSaved = useSongSelector((song) => song.isSaved)
  const isCloudSaved = useSongSelector((song) => song.cloudSongId !== null)
  const {
    createNewSong,
    openSong,
    saveSong,
    saveAsSong,
    renameSong,
    importSong,
    importSongLegacy,
    exportSong,
    publishSong,
  } = useCloudFile()

  return (
    <>
      <MenuItem onClick={createNewSong}>
        <Localized name="new-song" />
      </MenuItem>

      <MenuDivider />

      <MenuItem onClick={openSong}>
        <Localized name="open-song" />
      </MenuItem>

      <MenuItem onClick={saveSong} disabled={isSaved && isCloudSaved}>
        <Localized name="save-song" />
      </MenuItem>

      <MenuItem onClick={saveAsSong} disabled={!isCloudSaved}>
        <Localized name="save-as" />
      </MenuItem>

      <MenuItem
        onClick={() => setOpenVersionHistory(true)}
        disabled={!isCloudSaved}
      >
        <Localized name="version-history" />
      </MenuItem>

      <MenuItem onClick={renameSong} disabled={!isCloudSaved}>
        <Localized name="rename" />
      </MenuItem>

      <MenuDivider />

      <MenuItem onClick={hasFSAccess ? importSong : importSongLegacy}>
        <Localized name="import-midi" />
      </MenuItem>

      <MenuItem onClick={exportSong}>
        <Localized name="export-midi" />
      </MenuItem>

      <MenuDivider />

      <MenuItem onClick={publishSong} disabled={!isCloudSaved}>
        <Localized name="publish" />
      </MenuItem>
    </>
  )
}
