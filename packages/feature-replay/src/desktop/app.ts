import fs from "node:fs"
import path from "node:path"
import { _electron, type ElectronApplication, type Page } from "playwright"
import { pressKeys } from "./keyboard.ts"

// Starts the packaged desktop app and stands in only for the dialogs of the
// operating system. The main process, the menu bar and the files are real.

type MessageBox = { message: string; buttons: string[] }

declare global {
  var __realDialogs: () => void
  var __dialogs: {
    open: string[][]
    save: (string | null)[]
    message: number[]
    shown: MessageBox[]
    links: string[]
  }
}

export type DesktopApp = Awaited<ReturnType<typeof launchDesktopApp>>

const appPath = (electronDir: string) => {
  const out = path.join(electronDir, "out")
  const dir = process.env.DESKTOP_DIR ?? `signal-${process.platform}-${process.arch}`
  switch (process.platform) {
    case "darwin":
      return path.join(out, dir, "signal.app/Contents/MacOS/signal")
    case "win32":
      return path.join(out, dir, "signal.exe")
    default:
      return path.join(out, dir, "signal")
  }
}

const standInForDialogs = (app: ElectronApplication) =>
  app.evaluate(({ dialog, shell }) => {
    const state = { open: [], save: [], message: [], shown: [], links: [] }
    globalThis.__dialogs = state
    const queues = globalThis.__dialogs
    const real = { ...dialog }
    globalThis.__realDialogs = () => {
      Object.assign(dialog, real)
    }
    dialog.showOpenDialog = (async () => {
      const filePaths = queues.open.shift() ?? []
      return { canceled: filePaths.length === 0, filePaths }
    }) as typeof dialog.showOpenDialog
    dialog.showSaveDialog = (async () => {
      const filePath = queues.save.shift() ?? null
      return { canceled: filePath === null, filePath: filePath ?? "" }
    }) as typeof dialog.showSaveDialog
    dialog.showMessageBox = (async (_window: unknown, options: MessageBox) => {
      queues.shown.push({ message: options.message, buttons: options.buttons })
      return { response: queues.message.shift() ?? 1, checkboxChecked: false }
    }) as unknown as typeof dialog.showMessageBox
    shell.openExternal = async (url: string) => {
      queues.links.push(url)
    }
  })

export const launchDesktopApp = async ({
  electronDir,
  userData,
  args = [],
}: {
  electronDir: string
  userData: string
  args?: string[]
}) => {
  fs.mkdirSync(userData, { recursive: true })
  const electron = await _electron.launch({
    executablePath: appPath(electronDir),
    args: [`--user-data-dir=${userData}`, ...args],
  })
  await standInForDialogs(electron)
  const page = await electron.firstWindow()
  const confirms: string[] = []
  const answers: boolean[] = []
  page.on("dialog", (dialog) => {
    confirms.push(dialog.message())
    const answer = answers.shift() ?? true
    void (answer ? dialog.accept() : dialog.dismiss()).catch(() => {})
  })
  await waitUntilReady(page)
  // on Windows, Playwright starts the app through a shell
  const pid = await electron.evaluate(() => process.pid)

  return {
    electron,
    page,
    confirms,
    answers,
    pid,
    title: () =>
      electron.evaluate(({ BrowserWindow }) =>
        BrowserWindow.getAllWindows().map((window) => window.getTitle()),
      ),
    chooseMenu: (...labels: string[]) =>
      electron.evaluate(({ Menu, BrowserWindow }, labels) => {
        let items = Menu.getApplicationMenu()?.items ?? []
        for (const [i, label] of labels.entries()) {
          const item = items.find((item) => item.label === label)
          if (item === undefined) {
            throw new Error(`no menu item ${labels.join(" > ")}`)
          }
          if (i === labels.length - 1) {
            const window = BrowserWindow.getAllWindows()[0]
            item.click(undefined, window, window?.webContents)
          }
          items = item.submenu?.items ?? []
        }
      }, labels),
    focus: async () => {
      await electron.evaluate(({ app, BrowserWindow }) => {
        app.focus({ steal: true })
        BrowserWindow.getAllWindows()[0]?.focus()
      })
      await page.waitForTimeout(300)
    },
    press: (keys: string) => pressKeys(pid, keys),
  }
}

export const waitUntilReady = async (page: Page) => {
  await page.waitForFunction(() => document.title.endsWith("- signal"))
  // the overlay that covers the app until the sounds are loaded
  await page
    .getByText("Initializing", { exact: false })
    .waitFor({ state: "detached", timeout: 60_000 })
  await page.waitForTimeout(500)
}
