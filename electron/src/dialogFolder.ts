import { app } from "electron"
import log from "electron-log"
import { readFileSync, statSync, writeFileSync } from "fs"
import path from "path"

// The folder of the last file dialog. Electron opens every dialog in Downloads
// unless it is told a folder, so that the system does not remember it either.

const getFilePath = () =>
  path.join(app.getPath("userData"), "dialog-folder.json")

export const loadDialogFolder = (): string | undefined => {
  try {
    const { folder } = JSON.parse(readFileSync(getFilePath(), "utf8"))
    // for a folder that is gone, Electron would suggest its name for the file
    return statSync(folder).isDirectory() ? folder : undefined
  } catch {
    return undefined
  }
}

export const saveDialogFolder = (folder: string) => {
  try {
    writeFileSync(getFilePath(), JSON.stringify({ folder }))
  } catch (e) {
    log.error("Failed to save the folder of the file dialogs", e)
  }
}
