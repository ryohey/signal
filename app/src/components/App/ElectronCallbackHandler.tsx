import { useToast } from "dialog-hooks"
import { type FC, useEffect } from "react"
import { useCloudFile } from "../../features/cloud-file/hooks/useCloudFile"
import { useExportSong } from "../../features/export/hooks/useExport"
import { useAuth } from "../../hooks/useAuth"
import { useElectronSongFile } from "../../hooks/useElectronSongFile"
import { useHistory } from "../../hooks/useHistory"
import { useRootView } from "../../hooks/useRootView"
import { useSongFile } from "../../hooks/useSongFile"
import { useCurrentLanguage } from "../../localize/useLocalization"
import { getCloud } from "../../services/cloud"
import { ElectronCallback } from "./ElectronCallback"

export const ElectronCallbackHandler: FC = () => {
  const { isLoggedIn } = useAuth()
  const { setOpenSettingDialog, setOpenHelpDialog } = useRootView()
  const localSongFile = useSongFile()
  const electronSongFile = useElectronSongFile()
  const cloudSongFile = useCloudFile()
  const toast = useToast()
  const { undo, redo } = useHistory()
  const exportSong = useExportSong()
  const language = useCurrentLanguage()

  // for the menu bar
  useEffect(() => {
    window.electronAPI.languageChanged(language)
  }, [language])

  return (
    <ElectronCallback
      onNewFile={async () => {
        if (isLoggedIn) {
          await cloudSongFile.createNewSong()
        } else {
          await localSongFile.createNewSong()
        }
      }}
      onClickOpenFile={async () => {
        if (isLoggedIn) {
          await cloudSongFile.openSong()
        } else {
          await electronSongFile.openSong()
        }
      }}
      onOpenFile={async ({ filePath }) => {
        if (isLoggedIn) {
          await electronSongFile.openFile(filePath, cloudSongFile.saveIfNeeded)
        } else {
          await electronSongFile.openFile(filePath)
        }
      }}
      onSaveFile={async () => {
        if (isLoggedIn) {
          await cloudSongFile.saveSong()
        } else {
          await electronSongFile.saveSong()
        }
      }}
      onSaveFileAs={async () => {
        if (isLoggedIn) {
          await cloudSongFile.saveAsSong()
        } else {
          await electronSongFile.saveAsSong()
        }
      }}
      onRename={async () => {
        await cloudSongFile.renameSong()
      }}
      onImport={async () => {
        await cloudSongFile.importSong()
      }}
      onExportWav={() => {
        exportSong("WAV")
      }}
      onExportMp3={() => {
        exportSong("MP3")
      }}
      onUndo={undo}
      onRedo={redo}
      onCut={() => {}}
      onCopy={() => {}}
      onPaste={() => {}}
      onDuplicate={() => {}}
      onDelete={() => {}}
      onSelectAll={() => {}}
      onSelectNextNote={() => {}}
      onSelectPreviousNote={() => {}}
      onTransposeUpOctave={() => {}}
      onTransposeDownOctave={() => {}}
      onTranspose={() => {}}
      onQuantize={() => {}}
      onHumanize={() => {}}
      onVelocity={() => {}}
      onOpenSetting={() => {
        setOpenSettingDialog(true)
      }}
      onOpenHelp={() => {
        setOpenHelpDialog(true)
      }}
      onBrowserSignInCompleted={async ({ credential }) => {
        try {
          await getCloud().auth.signInWithCredential(credential)
        } catch {
          toast.error("Failed to sign in")
        }
      }}
    />
  )
}
