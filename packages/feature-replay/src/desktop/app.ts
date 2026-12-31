import { execFileSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import { setTimeout as sleep } from "node:timers/promises"
import { _electron, type ElectronApplication, type Page } from "playwright"
import { pressKeys } from "./keyboard.ts"
import { waitUntil } from "./script.ts"

// Starts the packaged desktop app and operates it from outside. The main
// process, the menu bar, the keys, and the files are real. Only the dialogs of
// the operating system and the browser are stood in for.

type StandIns = {
  open: string[]
  save: string[]
  answers: number[]
  questions: string[]
  folders: (string | null)[]
  links: string[]
}

declare global {
  var __standIns: StandIns
}

// The parts of Electron that are used here. Its own types come with the whole
// application, which is only installed in electron/.
type Bounds = { x: number; y: number; width: number; height: number }
type ElectronWindow = {
  getTitle: () => string
  getBounds: () => Bounds
  isVisible: () => boolean
  setBounds: (bounds: Bounds) => void
  focus: () => void
  close: () => void
  webContents: { getURL: () => string }
}
type ElectronMenu = {
  items: {
    label: string
    type: string
    submenu?: ElectronMenu | null
    click: (event: unknown, window: unknown, webContents: unknown) => void
  }[]
}
type Electron = {
  app: {
    focus: (options: { steal: boolean }) => void
    quit: () => void
    emit: (event: string) => void
  }
  BrowserWindow: { getAllWindows: () => ElectronWindow[] }
  Menu: { getApplicationMenu: () => ElectronMenu | null }
  dialog: object
  shell: { openExternal: (url: string) => Promise<void> }
}

export const packagedApp = (electronDir: string) => {
  const dir = path.join(
    electronDir,
    "out",
    `signal-${process.platform}-${process.arch}`,
  )
  switch (process.platform) {
    case "darwin":
      return {
        executable: path.join(dir, "signal.app/Contents/MacOS/signal"),
        bundle: path.join(dir, "signal.app"),
      }
    case "win32":
      return { executable: path.join(dir, "signal.exe"), bundle: null }
    default:
      return { executable: path.join(dir, "signal"), bundle: null }
  }
}

const installStandIns = (electron: ElectronApplication) =>
  electron.evaluate(({ dialog, shell }: Electron) => {
    globalThis.__standIns = {
      open: [],
      save: [],
      answers: [],
      questions: [],
      folders: [],
      links: [],
    }
    const standIns = globalThis.__standIns
    Object.assign(dialog, {
      showOpenDialog: async ({ defaultPath }: { defaultPath?: string }) => {
        standIns.folders.push(defaultPath ?? null)
        const file = standIns.open.shift()
        return {
          canceled: file === undefined,
          filePaths: file === undefined ? [] : [file],
        }
      },
      showSaveDialog: async ({ defaultPath }: { defaultPath?: string }) => {
        standIns.folders.push(defaultPath ?? null)
        const file = standIns.save.shift()
        return { canceled: file === undefined, filePath: file ?? "" }
      },
      showMessageBox: async (
        _window: unknown,
        { message, buttons }: { message: string; buttons: string[] },
      ) => {
        // Electron shows the warnings of the page this way too. Those are
        // answered through the browser, which must not be overtaken from here.
        if (buttons[0] === "OK") {
          return new Promise(() => {})
        }
        standIns.questions.push(`${message} [${buttons.join(", ")}]`)
        return {
          response: standIns.answers.shift() ?? 1,
          checkboxChecked: false,
        }
      },
    })
    shell.openExternal = async (url: string) => {
      standIns.links.push(url)
    }
  })

const waitUntilReady = async (page: Page) => {
  await page.waitForFunction(() => document.title.endsWith("- signal"))
  await page
    .getByText("Initializing")
    .waitFor({ state: "detached", timeout: 60_000 })
  await sleep(300)
}

// Reads something from the app. While windows open and close, the answer
// sometimes gets lost on the way or a window is already gone, so asks again.
const read = async <T>(ask: () => Promise<T>): Promise<T> => {
  for (let attempts = 1; ; attempts++) {
    try {
      return await ask()
    } catch (e) {
      if (
        attempts === 5 ||
        !/garbage collected|has been destroyed/.test((e as Error).message)
      ) {
        throw e
      }
      await sleep(200)
    }
  }
}

// The Macs of CI have no GPU that Electron can use, and the flag below does not
// help there. So the notes are not drawn, and the app says so in an alert.
// Anywhere else this alert is a warning like any other.
const isMissingGpuOfCI = (message: string) =>
  process.platform === "darwin" &&
  process.env["CI"] === "true" &&
  message.startsWith("WebGL can't be initialized")

// never the songs and settings of whoever runs this
export const startArguments = (userData: string, file?: string) => [
  `--user-data-dir=${userData}`,
  // the scripts choose the items of the menu bar by their English names
  "--lang=en-US",
  // Draws the notes on a machine without a GPU, which Electron no longer does
  // by itself
  "--enable-unsafe-swiftshader",
  ...(file === undefined ? [] : [file]),
]

export type DesktopApp = Awaited<ReturnType<typeof startDesktopApp>>

export const startDesktopApp = async ({
  electronDir,
  folder,
  userData,
  file,
}: {
  electronDir: string
  folder: string
  userData: string
  file?: string
}) => {
  const electron = await _electron.launch({
    executablePath: packagedApp(electronDir).executable,
    args: startArguments(userData, file),
    // what Linux looks at instead of --lang
    env: { ...process.env, LANGUAGE: "en" },
  })
  // on Windows the app is the child of a shell, so ask the app itself
  const pid = await electron.evaluate(() => process.pid)
  // The number of a process that has ended can belong to another one soon,
  // above all on Windows. So never ask the system about it, or end it by it,
  // after this.
  let hasEnded = false
  electron.on("close", () => {
    hasEnded = true
  })
  await installStandIns(electron)
  const page = await electron.firstWindow()
  page.setDefaultTimeout(10_000)
  const warnings: string[] = []
  page.on("dialog", (dialog) => {
    // closing asks the page first, which the app answers by itself
    if (dialog.type() !== "beforeunload") {
      if (isMissingGpuOfCI(dialog.message())) {
        console.warn("The notes are not drawn, this Mac has no usable GPU")
      } else {
        warnings.push(dialog.message())
      }
      dialog.accept().catch((e: Error) => {
        warnings.push(`could not be answered: ${e.message}`)
      })
    }
  })
  await waitUntilReady(page)

  const windows = () =>
    read(() =>
      electron.evaluate(({ BrowserWindow }: Electron) =>
        BrowserWindow.getAllWindows().map((window) => ({
          title: window.getTitle(),
          url: window.webContents.getURL(),
          bounds: window.getBounds(),
          isVisible: window.isVisible(),
        })),
      ),
    )
  const titles = async () =>
    (await windows()).map(({ title }) => title.replace(folder + path.sep, ""))

  return {
    page,
    pid,
    warnings,
    // of every window. Shows the file, and a star while it is not saved
    titles,
    waitForTitle: async (title: string) => {
      try {
        await waitUntil(`the title "${title}"`, async () =>
          (await titles()).includes(title),
        )
      } catch (e) {
        const now = JSON.stringify({ titles: await titles(), warnings })
        throw new Error(`${(e as Error).message}. There is ${now}`)
      }
    },
    windows,
    waitForNoWindow: () =>
      waitUntil(
        "the window to close",
        async () => (await windows()).length === 0,
      ),
    waitForQuestion: async () => {
      let questions: string[] = []
      await waitUntil("a question of the app", async () => {
        questions = await read(() =>
          electron.evaluate(() => globalThis.__standIns.questions),
        )
        return questions.length > 0
      })
      return questions[0]
    },
    // that the file dialogs started in, null when the app did not name one
    dialogFolders: () => electron.evaluate(() => globalThis.__standIns.folders),
    openedLinks: () => electron.evaluate(() => globalThis.__standIns.links),
    openNext: (file: string) =>
      electron.evaluate((_, file) => {
        globalThis.__standIns.open.push(file)
      }, file),
    saveNext: (file: string) =>
      electron.evaluate((_, file) => {
        globalThis.__standIns.save.push(file)
      }, file),
    answerNext: (...buttons: ("Close" | "Cancel")[]) =>
      electron.evaluate(
        (_, answers) => {
          globalThis.__standIns.answers.push(...answers)
        },
        buttons.map((button) => (button === "Close" ? 0 : 1)),
      ),
    menu: () =>
      electron.evaluate(({ Menu }: Electron) => {
        const read = (menu: ElectronMenu, parents: string[]): string[] =>
          menu.items.flatMap((item) => {
            const path = [...parents, item.label]
            return item.submenu != null
              ? read(item.submenu, path)
              : item.type === "separator"
                ? []
                : [path.join(" > ")]
          })
        const menu = Menu.getApplicationMenu()
        return menu === null ? [] : read(menu, [])
      }),
    choose: (...labels: string[]) =>
      electron.evaluate(({ BrowserWindow, Menu }: Electron, labels) => {
        let menu = Menu.getApplicationMenu()
        let item: ElectronMenu["items"][number] | undefined
        for (const label of labels) {
          item = menu?.items.find((item) => item.label === label)
          menu = item?.submenu ?? null
        }
        if (item === undefined) {
          throw new Error(`no item ${labels.join(" > ")} in the menu bar`)
        }
        const window = BrowserWindow.getAllWindows()[0]
        item.click({}, window, window?.webContents)
      }, labels),
    press: async (...keys: string[]) => {
      await electron.evaluate(({ app, BrowserWindow }: Electron) => {
        app.focus({ steal: true })
        BrowserWindow.getAllWindows()[0]?.focus()
      })
      await sleep(300)
      for (const key of keys) {
        pressKeys(pid, key)
        await sleep(400)
      }
    },
    // An input gives the page a file of the computer, as dropping one does
    drop: async (file: string) => {
      const input = await page.evaluateHandle(() => {
        const input = document.createElement("input")
        input.type = "file"
        return input
      })
      await input.setInputFiles(file)
      await input.evaluate((input) => {
        const dataTransfer = new DataTransfer()
        for (const file of input.files ?? []) {
          dataTransfer.items.add(file)
        }
        document.querySelector("canvas")?.dispatchEvent(
          new DragEvent("drop", {
            bubbles: true,
            cancelable: true,
            dataTransfer,
          }),
        )
      })
    },
    // clicks the middle of the piano roll, which draws a note there
    drawNote: async () => {
      const middle = await page.evaluate(() => {
        const [largest] = [...document.querySelectorAll("canvas")]
          .map((canvas) => canvas.getBoundingClientRect())
          .sort((a, b) => b.width * b.height - a.width * a.height)
        return {
          x: largest.x + largest.width / 2,
          y: largest.y + largest.height / 2,
        }
      })
      await page.mouse.click(middle.x, middle.y)
      await waitUntil("a note, which leaves the song unsaved", async () =>
        (await titles()).some((title) => title.endsWith(" * - signal")),
      )
    },
    closeWindow: (url = "") =>
      electron.evaluate(({ BrowserWindow }: Electron, url) => {
        BrowserWindow.getAllWindows()
          .find((window) => window.webContents.getURL().includes(url))
          ?.close()
      }, url),
    setBounds: (bounds: Bounds) =>
      electron.evaluate(({ BrowserWindow }: Electron, bounds) => {
        BrowserWindow.getAllWindows()[0].setBounds(bounds)
      }, bounds),
    clickDockIcon: () =>
      electron.evaluate(({ app }: Electron) => {
        app.emit("activate")
      }),
    quit: () =>
      electron.evaluate(({ app }: Electron) => {
        setTimeout(() => app.quit(), 0)
      }),
    isRunning: () => !hasEnded,
    waitForEnd: () => waitUntil("the app to end", () => hasEnded),
    kill: async () => {
      if (!hasEnded) {
        if (process.platform === "win32") {
          // Ending only the app leaves its helpers running there. They pile
          // up until the machine is too busy to go on.
          execFileSync("taskkill", ["/PID", `${pid}`, "/T", "/F"])
        } else {
          process.kill(pid, "SIGKILL")
        }
      }
      await waitUntil("the app to end", () => hasEnded)
      // the processes of the pages let go of the settings a little later
      await sleep(1000)
    },
  }
}

export const makeFolder = (parent: string) => {
  const folder = path.join(parent, "my songs")
  fs.mkdirSync(folder, { recursive: true })
  return folder
}
