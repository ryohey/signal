import {
  app,
  type BrowserWindow,
  dialog,
  type IpcMainInvokeEvent,
  ipcMain,
  shell,
} from "electron"
import log from "electron-log"
import { mkdir, readdir, readFile, realpath, writeFile } from "fs/promises"
import { dirname, isAbsolute, join } from "path"
import { getArgument } from "./arguments"
import { signInWithBrowser } from "./auth"
import { loadDialogFolder, saveDialogFolder } from "./dialogFolder"
import type { FirebaseCredential } from "./FirebaseCredential"
import {
  InstrumentCacheFolder,
  type InstrumentInfo,
} from "./InstrumentCacheFolder"
import type { TextFieldCommand } from "./preload"

const getInstrumentCache = () =>
  new InstrumentCacheFolder(join(app.getPath("userData"), "sf1-cache"))

interface Callbacks {
  getMainWindow: () => BrowserWindow | null
  onReady: () => void
  onAuthStateChanged: (isLoggedIn: boolean) => void
  onMainWindowClose: () => void
  onAuthCallback: (credential: FirebaseCredential) => void
}

const api = ({
  getMainWindow,
  onReady,
  onAuthStateChanged,
  onMainWindowClose,
  onAuthCallback,
}: Callbacks) => ({
  ready: () => {
    onReady()
  },
  getVersion: async () => app.getVersion(),
  showMessageBox: async (
    _e: IpcMainInvokeEvent,
    {
      message,
      buttons,
      type,
    }: {
      message: string
      buttons: string[]
      type?: "none" | "info" | "error" | "question" | "warning"
    },
  ) => {
    const options = { message, buttons, type }
    const window = getMainWindow()
    const result = await (window === null
      ? dialog.showMessageBox(options)
      : dialog.showMessageBox(window, options))
    return result.response
  },
  showOpenDialog: async () => {
    const fileObj = await dialog.showOpenDialog({
      defaultPath: loadDialogFolder(),
      properties: ["openFile"],
      filters: [{ name: "MIDI File", extensions: ["mid", "midi"] }],
    })
    if (fileObj.canceled) {
      return null
    }
    const path = fileObj.filePaths[0]
    saveDialogFolder(dirname(path))
    const content = await readFile(path)
    return { path, content: content.buffer }
  },
  showOpenDirectoryDialog: async () => {
    const fileObj = await dialog.showOpenDialog({
      defaultPath: loadDialogFolder(),
      properties: ["openDirectory"],
    })
    if (fileObj.canceled) {
      return null
    }
    const path = fileObj.filePaths[0]
    saveDialogFolder(path)
    return path
  },
  saveFile: async (_e: IpcMainInvokeEvent, path: string, data: ArrayBuffer) => {
    await writeFile(path, Buffer.from(data))
  },
  readFile: async (_e: IpcMainInvokeEvent, path: string) => {
    const filePath = isAbsolute(path) ? path : join(app.getAppPath(), path)
    const content = await readFile(filePath)
    return content.buffer
  },
  searchSoundFonts: async (_e: IpcMainInvokeEvent, path: string) => {
    const files = await readdir(path, { withFileTypes: true })
    return files
      .filter((f) => f.isFile() && f.name.endsWith(".sf2"))
      .map((f) => join(f.parentPath, f.name))
  },
  listCachedInstruments: async () => getInstrumentCache().list(),
  readCachedInstrument: async (_e: IpcMainInvokeEvent, sha256: string) =>
    getInstrumentCache().read(sha256),
  saveCachedInstrument: async (
    _e: IpcMainInvokeEvent,
    info: InstrumentInfo,
    data: ArrayBuffer,
  ) => getInstrumentCache().save(info, data),
  deleteCachedInstruments: async (
    _e: IpcMainInvokeEvent,
    hashes: readonly string[],
  ) => getInstrumentCache().delete(hashes),
  // Selects the file, or opens the folder without one
  showCachedInstrument: async (_e: IpcMainInvokeEvent, sha256?: string) => {
    const cache = getInstrumentCache()
    const filePath =
      sha256 === undefined ? undefined : await cache.findPath(sha256)
    await mkdir(cache.directory, { recursive: true })
    // The app from the Microsoft Store sees its files at another place than
    // the Explorer. This is the real one.
    if (filePath !== undefined) {
      shell.showItemInFolder(await realpath(filePath))
      return
    }
    const error = await shell.openPath(await realpath(cache.directory))
    if (error !== "") {
      throw new Error(error)
    }
  },
  showSaveDialog: async () => {
    const fileObj = await dialog.showSaveDialog({
      defaultPath: loadDialogFolder(),
      filters: [{ name: "MIDI File", extensions: ["mid", "midi"] }],
    })
    if (fileObj.canceled) {
      return null
    }
    const path = fileObj.filePath
    if (!path) {
      return null
    }
    saveDialogFolder(dirname(path))
    return { path }
  },
  addRecentDocument: (_e: IpcMainInvokeEvent, path: string) => {
    app.addRecentDocument(path)
  },
  getArgument: async () => getArgument(),
  openAuthWindow: async () => {
    try {
      const credential = await signInWithBrowser()
      onAuthCallback(credential)
    } catch (e) {
      log.error(e)
    }
  },
  authStateChanged: (_e: IpcMainInvokeEvent, isLoggedIn: boolean) => {
    onAuthStateChanged(isLoggedIn)
  },
  editTextField: (
    { sender }: IpcMainInvokeEvent,
    command: TextFieldCommand,
  ) => {
    switch (command) {
      case "onUndo":
        return sender.undo()
      case "onRedo":
        return sender.redo()
      case "onCut":
        return sender.cut()
      case "onCopy":
        return sender.copy()
      case "onPaste":
        return sender.paste()
      case "onSelectAll":
        return sender.selectAll()
    }
  },
  closeMainWindow: () => {
    onMainWindowClose()
  },
})

export type IpcMainAPI = ReturnType<typeof api>

export const registerIpcMain = (callbacks: Callbacks) => {
  Object.entries(api(callbacks)).forEach(([name, func]) => {
    ipcMain.handle(name, func)
  })
}
