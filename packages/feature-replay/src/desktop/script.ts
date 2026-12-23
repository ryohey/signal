import { setTimeout as sleep } from "node:timers/promises"
import type { DesktopApp } from "./app.ts"

// Scripts named <name>.desktop.ts in the feature map operate the real desktop
// app. They cover what operation logs cannot reach: its main process.

export type Platform = "mac" | "windows" | "linux"

export type DesktopContext = {
  platform: Platform
  /** an empty folder for the files of this script */
  folder: string
  /** writes a song of the feature map to a file */
  writeSong: (song: string, fileName: string) => string
  /** how many notes each track of a file has */
  countNotes: (file: string) => number[]
  /** starts the app. It keeps its settings when it is started again */
  start: (options?: {
    file?: string
    waitUntilLoaded?: boolean
  }) => Promise<DesktopApp>
  /** opens a file the way the operating system does while the app is running */
  openFromSystem: (file: string) => void
}

export type DesktopScript = {
  /** all of them otherwise */
  platforms?: Platform[]
  run: (context: DesktopContext) => Promise<void>
}

export const defineDesktopScript = (script: DesktopScript) => script

export const waitUntil = async (
  what: string,
  condition: () => Promise<boolean> | boolean,
  seconds = 15,
) => {
  const end = Date.now() + seconds * 1000
  while (!(await condition())) {
    if (Date.now() > end) {
      throw new Error(`waited ${seconds} seconds in vain: ${what}`)
    }
    await sleep(100)
  }
}

export const isRunning = (pid: number) => {
  try {
    process.kill(pid, 0)
    return true
  } catch {
    return false
  }
}
