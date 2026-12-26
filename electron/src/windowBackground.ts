import { app } from "electron"
import log from "electron-log"
import { readFileSync, writeFileSync } from "fs"
import path from "path"

// The color of the window until the page is drawn. Without one it is white. The
// theme is stored in the page, which is too late, so the last color is kept here.

// backgroundColor of the dark theme, which is the default of the app
const defaultColor = "hsl(228, 10%, 16%)"

const getFilePath = () =>
  path.join(app.getPath("userData"), "window-background.json")

export const loadWindowBackground = (): string => {
  try {
    const { color } = JSON.parse(readFileSync(getFilePath(), "utf8"))
    return typeof color === "string" ? color : defaultColor
  } catch {
    // not saved yet
    return defaultColor
  }
}

export const saveWindowBackground = (color: string) => {
  if (color === loadWindowBackground()) {
    return
  }
  try {
    writeFileSync(getFilePath(), JSON.stringify({ color }))
  } catch (e) {
    log.error("Failed to save the background color of the window", e)
  }
}
