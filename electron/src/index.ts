import {
  app,
  BrowserWindow,
  Menu,
  type MenuItemConstructorOptions,
  shell,
} from "electron"
import log from "electron-log"
import windowStateKeeper from "electron-window-state"
import path from "path"
import { getArgument } from "./arguments"
import { defaultMenuTemplate } from "./defaultMenu"
import { Ipc, type IpcEvent } from "./ipc"
import { registerIpcMain } from "./ipcMain"
import { menuTemplate } from "./menu"
import { getMenuLabels, getMenuLanguage, type MenuLanguage } from "./menuLabels"

const isMas = process.mas === true

log.initialize()

log.info(
  "electron:launch",
  `v${app.getVersion()}, platform: ${process.platform}, arch: ${process.arch}, env: ${process.env.NODE_ENV}, isPacked: ${app.isPackaged}, isMas: ${isMas}, userData: ${app.getPath("userData")}`,
)

// Two apps cannot share the settings: the second one would never finish loading.
// So it hands its file to the first one and ends. macOS does this by itself for
// the app of the Mac App Store.
const additionalData = { filePath: getArgument() }
const isFirstInstance = isMas || app.requestSingleInstanceLock(additionalData)

if (!isFirstInstance) {
  log.info("electron:event:quit", "Another instance is running")
  app.quit()
}

app.on("second-instance", (_event, _argv, _directory, data) => {
  log.info("electron:event:second-instance")
  const { filePath } = data as typeof additionalData
  if (filePath !== null) {
    openFile(filePath)
  } else if (mainWindow === null) {
    createWindow()
  }
  showMainWindow()
})

process.on("uncaughtException", (err) => {
  log.error("electron:event:uncaughtException")
  log.error(err)
  log.error(err.stack)
})

process.on("unhandledRejection", (err) => {
  log.error("electron:event:unhandledRejection")
  log.error(err)
})

let mainWindow: BrowserWindow | null = null
let mainMenu: Electron.Menu

// What the menu bar depends on. The page tells both.
let isLoggedIn = false
let language: MenuLanguage = "en"

// Whether the page of the main window can receive events. What comes earlier
// waits for it.
let isPageReady = false
let waiting: (() => void)[] = []

// The main window is hidden until its page is drawn
let isWindowHidden = false
let revealMainWindow = () => {}

// When the page takes longer than this, as without a working connection, the
// window shows without it
const MAX_HIDDEN_TIME = 5000

// Whether the main window is closing because the app is asked to quit
let isQuitRequested = false
let isClosingToQuit = false

const ipc = new Ipc()

// Opens the main window if there is none, as on macOS after closing it
function whenPageIsReady(callback: () => void) {
  if (isPageReady) {
    callback()
    return
  }
  waiting.push(callback)
  if (mainWindow === null && app.isReady()) {
    createWindow()
  }
}

function openFile(filePath: string) {
  whenPageIsReady(() => ipc.send("onOpenFile", { filePath }))
}

function showMainWindow() {
  // it is still starting, and shows when it is ready
  if (isWindowHidden) {
    return
  }
  if (mainWindow?.isMinimized()) {
    mainWindow.restore()
  }
  mainWindow?.focus()
}

const edit =
  (name: IpcEvent["name"]): NonNullable<MenuItemConstructorOptions["click"]> =>
  (_item, _window, event) =>
    ipc.send(name, undefined, event.triggeredByAccelerator)

function updateMainMenu() {
  mainMenu = Menu.buildFromTemplate(
    menuTemplate({
      labels: getMenuLabels(language),
      isLoggedIn,
      onClickNew: () => {
        if (mainWindow === null) {
          createWindow() // starts with a new song
        } else {
          ipc.send("onNewFile")
        }
      },
      onClickOpen: () => whenPageIsReady(() => ipc.send("onClickOpenFile")),
      onClickSave: () => ipc.send("onSaveFile"),
      onClickSaveAs: () => ipc.send("onSaveFileAs"),
      onClickRename: () => ipc.send("onRename"),
      onClickImport: () => ipc.send("onImport"),
      onClickExportWav: () => ipc.send("onExportWav"),
      onClickExportMp3: () => ipc.send("onExportMp3"),
      onClickUndo: edit("onUndo"),
      onClickRedo: edit("onRedo"),
      onClickCut: edit("onCut"),
      onClickCopy: edit("onCopy"),
      onClickPaste: edit("onPaste"),
      onClickDuplicate: edit("onDuplicate"),
      onClickDelete: edit("onDelete"),
      onClickSelectAll: edit("onSelectAll"),
      onClickSelectNextNote: edit("onSelectNextNote"),
      onClickSelectPreviousNote: edit("onSelectPreviousNote"),
      onClickTransposeUpOctave: () => ipc.send("onTransposeUpOctave"),
      onClickTransposeDownOctave: () => ipc.send("onTransposeDownOctave"),
      onClickTranspose: edit("onTranspose"),
      onClickQuantize: edit("onQuantize"),
      onClickHumanize: () => ipc.send("onHumanize"),
      onClickVelocity: () => ipc.send("onVelocity"),
      onClickSetting: () => whenPageIsReady(() => ipc.send("onOpenSetting")),
      onClickHelp: () => whenPageIsReady(() => ipc.send("onOpenHelp")),
      onClickSupport: () => openSupportPage(),
    }),
  )
  Menu.setApplicationMenu(mainMenu)
}

registerIpcMain({
  getMainWindow() {
    return mainWindow
  },
  onReady() {
    isPageReady = true
    revealMainWindow()
    const callbacks = waiting
    waiting = []
    callbacks.forEach((callback) => callback())
  },
  onAuthStateChanged(value) {
    isLoggedIn = value
    updateMainMenu()
  },
  onLanguageChanged(value) {
    language = value
    updateMainMenu()
  },
  onMainWindowClose() {
    mainWindow?.destroy()
    // asking about unsaved changes has stopped the app from quitting
    if (isClosingToQuit) {
      app.quit()
    }
  },
  onAuthCallback(credential) {
    log.info("electron:event:open-url", "ID Token is received")
    mainWindow?.focus()
    ipc.send("onBrowserSignInCompleted", { credential })
  },
})

const createWindow = (): void => {
  const mainWindowState = windowStateKeeper({
    defaultWidth: 960,
    defaultHeight: 720,
  })

  // Create the browser window.
  const window = new BrowserWindow({
    x: mainWindowState.x,
    y: mainWindowState.y,
    width: mainWindowState.width,
    height: mainWindowState.height,
    show: false,
    // of the dark theme. Otherwise the window can be white for a moment.
    backgroundColor: "hsl(228, 10%, 16%)",
    title: `signal v${app.getVersion()}`,
    titleBarStyle: isMas ? "hidden" : "default",
    trafficLightPosition: { x: 10, y: 17 },
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: false,
      preload: path.join(__dirname, "preload.js"),
    },
  })

  mainWindow = window
  ipc.webContents = window.webContents

  isWindowHidden = true
  const reveal = () => {
    clearTimeout(timer)
    if (!isWindowHidden || mainWindow !== window) {
      return
    }
    isWindowHidden = false
    // shows the window by itself if it was maximized
    mainWindowState.manage(window)
    window.show()
  }
  const timer = setTimeout(reveal, MAX_HIDDEN_TIME)
  revealMainWindow = reveal

  window.on("close", () => {
    isClosingToQuit = isQuitRequested
    isQuitRequested = false
  })

  window.on("closed", () => {
    mainWindow = null
    ipc.webContents = null
    isPageReady = false
  })

  // and load the index.html of the app.
  if (!app.isPackaged) {
    window.loadURL("http://localhost:3000/edit")
    window.webContents.openDevTools()
  } else {
    window.loadFile(path.join(__dirname, "..", "dist_renderer", "edit.html"))
  }

  isLoggedIn = false
  updateMainMenu()

  window.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith("http")) {
      shell.openExternal(url)
    }
    return { action: "deny" }
  })

  log.info("electron:event:createWindow", "Window created")
}

// This method will be called when Electron has finished
// initialization and is ready to create browser windows.
// Some APIs can only be used after this event occurs.
app.on("ready", () => {
  log.info("electron:event:ready")
  if (isFirstInstance) {
    language = getMenuLanguage(app.getLocale())
    createWindow()
  }
})

// Quit when all windows are closed, except on macOS. There, it's common
// for applications and their menu bar to stay active until the user quits
// explicitly with Cmd + Q.
app.on("window-all-closed", () => {
  log.info("electron:event:window-all-closed")
  if (process.platform !== "darwin") {
    app.quit()
  }
})

app.on("before-quit", () => {
  isQuitRequested = true
})

app.on("activate", () => {
  log.info("electron:event:activate")
  // On OS X it's common to re-create a window in the app when the
  // dock icon is clicked and there are no other windows open.
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow()
  }
})

app.on("open-file", (event, filePath) => {
  log.info("electron:event:open-file", filePath)
  event.preventDefault()
  openFile(filePath)
})

app.on("browser-window-focus", (_event, window) => {
  log.info("electron:event:browser-window-focus")
  const defaultMenu = Menu.buildFromTemplate(
    defaultMenuTemplate(getMenuLabels(language)),
  )
  Menu.setApplicationMenu(window === mainWindow ? mainMenu : defaultMenu)
})

function openSupportPage() {
  shell.openExternal("https://signalmidi.app/support")
}

log.info("electron:event:app-ready")
