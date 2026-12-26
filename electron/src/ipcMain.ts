import {
  app,
  type BrowserWindow,
  dialog,
  type IpcMainInvokeEvent,
  ipcMain,
} from "electron"
import log from "electron-log"
import { readdir, readFile, writeFile } from "fs/promises"
import { isAbsolute, join } from "path"
import { getArgument } from "./arguments"
import { signInWithBrowser } from "./auth"
import type { FirebaseCredential } from "./FirebaseCredential"
import type { TextFieldCommand } from "./preload"

interface Callbacks {
  getMainWindow: () => BrowserWindow | null
  onReady: () => void
  onAuthStateChanged: (isLoggedIn: boolean) => void
  onShowWindow: () => void
  onWindowBackgroundChanged: (color: string) => void
  onMainWindowClose: () => void
  onAuthCallback: (credential: FirebaseCredential) => void
}

const api = ({
  getMainWindow,
  onReady,
  onAuthStateChanged,
  onShowWindow,
  onWindowBackgroundChanged,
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
      properties: ["openFile"],
      filters: [{ name: "MIDI File", extensions: ["mid", "midi"] }],
    })
    if (fileObj.canceled) {
      return null
    }
    const path = fileObj.filePaths[0]
    const content = await readFile(path)
    return { path, content: content.buffer }
  },
  showOpenDirectoryDialog: async () => {
    const fileObj = await dialog.showOpenDialog({
      properties: ["openDirectory"],
    })
    if (fileObj.canceled) {
      return null
    }
    const path = fileObj.filePaths[0]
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
      .map((f) => join(f.path, f.name))
  },
  showSaveDialog: async () => {
    const fileObj = await dialog.showSaveDialog({
      filters: [{ name: "MIDI File", extensions: ["mid", "midi"] }],
    })
    if (fileObj.canceled) {
      return null
    }
    const path = fileObj.filePath
    if (!path) {
      return null
    }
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
  showWindow: () => {
    onShowWindow()
  },
  setWindowBackground: (_e: IpcMainInvokeEvent, color: string) => {
    onWindowBackgroundChanged(color)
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
