import { useToast } from "dialog-hooks"
import {
  GithubAuthProvider,
  GoogleAuthProvider,
  OAuthProvider,
  signInWithCredential,
} from "firebase/auth"
import type { FC } from "react"
import type { FirebaseCredential } from "../../../../electron/src/FirebaseCredential"
import { useCloudFile } from "../../features/cloud-file/hooks/useCloudFile"
import { useExportSong } from "../../features/export/hooks/useExport"
import { auth } from "../.././firebase/firebase"
import { useAuth } from "../../hooks/useAuth"
import { useElectronSongFile } from "../../hooks/useElectronSongFile"
import { useHistory } from "../../hooks/useHistory"
import { useRootView } from "../../hooks/useRootView"
import { useSongFile } from "../../hooks/useSongFile"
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
      onVelocity={() => {}}
      onOpenSetting={() => {
        setOpenSettingDialog(true)
      }}
      onOpenHelp={() => {
        setOpenHelpDialog(true)
      }}
      onBrowserSignInCompleted={async ({ credential: credentialJSON }) => {
        const credential = createCredential(credentialJSON)
        try {
          await signInWithCredential(auth, credential)
        } catch {
          toast.error("Failed to sign in")
        }
      }}
    />
  )
}

function createCredential(credential: FirebaseCredential) {
  switch (credential.providerId) {
    case "google.com":
      return GoogleAuthProvider.credential(
        credential.idToken,
        credential.accessToken,
      )
    case "github.com":
      return GithubAuthProvider.credential(credential.accessToken)
    case "apple.com": {
      const provider = new OAuthProvider("apple.com")
      return provider.credential({
        idToken: credential.idToken,
        accessToken: credential.accessToken,
      })
    }
    default:
      throw new Error("Invalid provider")
  }
}
