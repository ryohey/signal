import { execFile, execFileSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { setTimeout as sleep } from "node:timers/promises"
import { pathToFileURL } from "node:url"
import { promisify } from "node:util"
import { listDesktopScripts, loadSong } from "../featureMap.ts"
import { midiToSongState, songFileToMidi } from "../song.ts"
import {
  type DesktopApp,
  makeFolder,
  packagedApp,
  startArguments,
  startDesktopApp,
} from "./app.ts"
import type { DesktopContext, DesktopScript, Platform } from "./script.ts"

const PLATFORMS: Partial<Record<NodeJS.Platform, Platform>> = {
  darwin: "mac",
  win32: "windows",
}
const platform = PLATFORMS[process.platform] ?? "linux"

const TIMEOUT = 120_000

const runScript = async (
  mapDir: string,
  electronDir: string,
  script: DesktopScript,
) => {
  const parent = fs.mkdtempSync(
    path.join(fs.realpathSync.native(os.tmpdir()), "signal-desktop-"),
  )
  const folder = makeFolder(parent)
  const userData = path.join(parent, "settings")
  const started: DesktopApp[] = []
  const context: DesktopContext = {
    platform,
    folder,
    writeSong: (song, fileName) => {
      const file = path.join(folder, fileName)
      fs.writeFileSync(file, songFileToMidi(loadSong(mapDir, song)))
      return file
    },
    countNotes: (file) =>
      midiToSongState(new Uint8Array(fs.readFileSync(file))).tracks.map(
        (track) => track.notes.length,
      ),
    start: async (options = {}) => {
      const app = await startDesktopApp({
        electronDir,
        folder,
        userData,
        ...options,
      })
      started.push(app)
      return app
    },
    startAgain: async (file) => {
      await promisify(execFile)(
        packagedApp(electronDir).executable,
        [
          // Playwright starts the first one like this too
          ...(platform === "linux" ? ["--no-sandbox"] : []),
          ...startArguments(userData, file),
        ],
        { timeout: 30_000 },
      )
    },
    openFromSystem: (file) => {
      const { bundle } = packagedApp(electronDir)
      if (bundle === null) {
        throw new Error("only macOS hands files to a running app")
      }
      execFileSync("open", ["-a", bundle, file])
    },
  }
  try {
    await Promise.race([
      script.run(context),
      sleep(TIMEOUT, undefined, { ref: false }).then(() => {
        throw new Error(`not finished after ${TIMEOUT / 1000} seconds`)
      }),
    ])
  } finally {
    for (const app of started) {
      await app.kill()
    }
    fs.rmSync(parent, { recursive: true, force: true, maxRetries: 5 })
  }
}

export const runDesktopScripts = async (
  mapDir: string,
  electronDir: string,
  filters: string[],
) => {
  const { executable } = packagedApp(electronDir)
  if (!fs.existsSync(executable)) {
    throw new Error(
      `${executable} is missing. Make it with: pnpm build:electron && npm run package --prefix electron`,
    )
  }
  const ids = listDesktopScripts(mapDir, filters)
  let failures = 0
  // one at a time, because only one window can have the keyboard
  for (const id of ids) {
    const file = pathToFileURL(path.join(mapDir, `${id}.desktop.ts`)).href
    const script: DesktopScript = (await import(file)).default
    if (
      script.platforms !== undefined &&
      !script.platforms.includes(platform)
    ) {
      console.log(`SKIP   ${id} (not for ${platform})`)
      continue
    }
    try {
      await runScript(mapDir, electronDir, script)
      console.log(`OK     ${id}`)
    } catch (e) {
      failures++
      console.log(`FAILED ${id}\n${(e as Error).stack}`)
    }
  }
  return failures
}
