import { contextBridge, ipcRenderer, webUtils } from "electron"
import type { ElectronAPI } from "./ElectronAPI"
import type { IpcEvent, ParamsForEvent } from "./ipc"
import type { IpcMainAPI } from "./ipcMain"

type Tail<T extends unknown[]> = T extends [unknown, ...infer Rest] ? Rest : []

const textFieldCommands = [
  "onUndo",
  "onRedo",
  "onCut",
  "onCopy",
  "onPaste",
  "onSelectAll",
] as const
export type TextFieldCommand = (typeof textFieldCommands)[number]

const isTextField = (element: Element | null) =>
  element?.matches(
    "textarea, [contenteditable], input:not([type=range], [type=checkbox], [type=radio], [type=button])",
  )

// Whether a key of the menu bar belongs to a field, not to the notes behind it
const isForTextField = (byKey: boolean) =>
  byKey && isTextField(document.activeElement)

// On macOS a field does not handle these keys by itself, but leaves them to the
// menu bar. Several parts of the page listen to the same event, so this must
// not be done in register.
if (process.platform === "darwin") {
  for (const name of textFieldCommands) {
    ipcRenderer.on(name, (_event, _value, byKey: boolean) => {
      if (isForTextField(byKey)) {
        ipcRenderer.invoke("editTextField", name)
      }
    })
  }
}

const register =
  <T extends IpcEvent["name"]>(name: T) =>
  (callback: (params: ParamsForEvent<T>) => void) => {
    const listener = (
      _event: Electron.IpcRendererEvent,
      value: ParamsForEvent<T>,
      byKey: boolean,
    ) => {
      if (!isForTextField(byKey)) {
        callback(value)
      }
    }
    ipcRenderer.on(name, listener)
    return () => {
      ipcRenderer.removeListener(name, listener)
    }
  }

const invoke =
  <T extends keyof IpcMainAPI>(name: T) =>
  (...params: Tail<Parameters<IpcMainAPI[T]>>) =>
    ipcRenderer.invoke(name, ...params) as ReturnType<IpcMainAPI[T]>

const api: ElectronAPI = {
  onNewFile: register("onNewFile"),
  onClickOpenFile: register("onClickOpenFile"),
  onOpenFile: register("onOpenFile"),
  onSaveFile: register("onSaveFile"),
  onSaveFileAs: register("onSaveFileAs"),
  onRename: register("onRename"),
  onImport: register("onImport"),
  onExportWav: register("onExportWav"),
  onExportMp3: register("onExportMp3"),
  onUndo: register("onUndo"),
  onRedo: register("onRedo"),
  onCut: register("onCut"),
  onCopy: register("onCopy"),
  onPaste: register("onPaste"),
  onDuplicate: register("onDuplicate"),
  onDelete: register("onDelete"),
  onSelectAll: register("onSelectAll"),
  onSelectNextNote: register("onSelectNextNote"),
  onSelectPreviousNote: register("onSelectPreviousNote"),
  onTransposeUpOctave: register("onTransposeUpOctave"),
  onTransposeDownOctave: register("onTransposeDownOctave"),
  onTranspose: register("onTranspose"),
  onQuantize: register("onQuantize"),
  onHumanize: register("onHumanize"),
  onVelocity: register("onVelocity"),
  onOpenSetting: register("onOpenSetting"),
  onOpenHelp: register("onOpenHelp"),
  onBrowserSignInCompleted: register("onBrowserSignInCompleted"),
  // tell to main process that the renderer process is ready
  ready: invoke("ready"),
  getVersion: invoke("getVersion"),
  getPathForFile: (file) => webUtils.getPathForFile(file),
  showMessageBox: invoke("showMessageBox"),
  showOpenDialog: invoke("showOpenDialog"),
  showOpenDirectoryDialog: invoke("showOpenDirectoryDialog"),
  showSaveDialog: invoke("showSaveDialog"),
  saveFile: invoke("saveFile"),
  readFile: invoke("readFile"),
  searchSoundFonts: invoke("searchSoundFonts"),
  listCachedInstruments: invoke("listCachedInstruments"),
  readCachedInstrument: invoke("readCachedInstrument"),
  saveCachedInstrument: invoke("saveCachedInstrument"),
  deleteCachedInstruments: invoke("deleteCachedInstruments"),
  showCachedInstrument: invoke("showCachedInstrument"),
  addRecentDocument: invoke("addRecentDocument"),
  getArgument: invoke("getArgument"),
  openAuthWindow: invoke("openAuthWindow"),
  authStateChanged: invoke("authStateChanged"),
  closeMainWindow: invoke("closeMainWindow"),
}

contextBridge.exposeInMainWorld("electronAPI", api)
