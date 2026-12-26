import type { WebContents } from "electron"
import type { FirebaseCredential } from "./FirebaseCredential"

export type IpcEvent =
  | { name: "onNewFile" }
  | { name: "onClickOpenFile" }
  | { name: "onSaveFile" }
  | { name: "onSaveFileAs" }
  | { name: "onRename" }
  | { name: "onImport" }
  | { name: "onExportWav" }
  | { name: "onExportMp3" }
  | { name: "onUndo" }
  | { name: "onRedo" }
  | { name: "onCut" }
  | { name: "onCopy" }
  | { name: "onPaste" }
  | { name: "onDuplicate" }
  | { name: "onDelete" }
  | { name: "onSelectAll" }
  | { name: "onSelectNextNote" }
  | { name: "onSelectPreviousNote" }
  | { name: "onTransposeUpOctave" }
  | { name: "onTransposeDownOctave" }
  | { name: "onTranspose" }
  | { name: "onQuantize" }
  | { name: "onHumanize" }
  | { name: "onVelocity" }
  | { name: "onOpenSetting" }
  | { name: "onOpenHelp" }
  | { name: "onOpenFile"; params: { filePath: string } }
  | {
      name: "onBrowserSignInCompleted"
      params: { credential: FirebaseCredential }
    }

export type ParamsForEvent<T extends IpcEvent["name"]> =
  Extract<IpcEvent, { name: T }> extends { params: infer P } ? P : undefined

export class Ipc {
  webContents: WebContents | null = null

  // byKey tells that a key of the menu bar was pressed, which may have been
  // meant for a text field
  send<T extends IpcEvent["name"]>(
    name: T,
    params?: ParamsForEvent<T>,
    byKey = false,
  ): void {
    this.webContents?.send(name, params, byKey)
  }
}
