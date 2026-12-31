import type { DesktopMenuItem } from "../steps.ts"

export type PageDesktop = {
  chooseMenu: (item: DesktopMenuItem) => void
  openFromDesktop: (name: string, bytes: number[]) => void
}

// Stands in for the main process of the desktop app: its menu bar, its file
// dialogs, and the files of the computer. The page itself is the same.
//
// Runs inside the page, see runtime.ts. Only for logs that open a song with
// "desktop". Goes after installEnvironment.
export const installDesktop = () => {
  const EVENTS: Record<DesktopMenuItem, string> = {
    New: "onNewFile",
    Open: "onClickOpenFile",
    Save: "onSaveFile",
    "Save As": "onSaveFileAs",
    Rename: "onRename",
    Import: "onImport",
    "Export WAV": "onExportWav",
    "Export MP3": "onExportMp3",
    Settings: "onOpenSetting",
    Undo: "onUndo",
    Redo: "onRedo",
    Cut: "onCut",
    Copy: "onCopy",
    Paste: "onPaste",
    Duplicate: "onDuplicate",
    Delete: "onDelete",
    "Select All": "onSelectAll",
    "Select Next Note": "onSelectNextNote",
    "Select Previous Note": "onSelectPreviousNote",
    "Octave Up": "onTransposeUpOctave",
    "Octave Down": "onTransposeDownOctave",
    Transpose: "onTranspose",
    Quantize: "onQuantize",
    Humanize: "onHumanize",
    Velocity: "onVelocity",
    Help: "onOpenHelp",
  }

  const { userAgent } = navigator
  Object.defineProperty(navigator, "userAgent", {
    value: `${userAgent} Electron/36.0.0`,
  })

  const listeners = new Map<string, Set<(params?: unknown) => void>>()
  const emit = (event: string, params?: unknown) => {
    for (const listener of [...(listeners.get(event) ?? [])]) {
      listener(params)
    }
  }

  const files = new Map<string, ArrayBuffer>()
  const writtenByDialog = new Set<string>()
  const toPath = (name: string) => `/songs/${name}`
  const toName = (path: string) => path.split("/").at(-1) ?? path
  const environment = window.__environment

  const methods: Record<string, (...args: never[]) => unknown> = {
    ready: () => {},
    getVersion: async () => "1.0.0",
    getPathForFile: () => "",
    showMessageBox: async ({ message }: { message: string }) =>
      window.confirm(message) ? 0 : 1,
    showOpenDialog: async () => {
      const file = environment.takeFileToOpen()
      if (file === null) {
        return null
      }
      const content = new Uint8Array(file.bytes).buffer
      files.set(toPath(file.name), content)
      return { path: toPath(file.name), content }
    },
    showOpenDirectoryDialog: async () => "/sounds",
    showSaveDialog: async () => {
      if (environment.isNextFileDialogCancelled()) {
        return null
      }
      writtenByDialog.add(toPath("untitled.mid"))
      return { path: toPath("untitled.mid") }
    },
    saveFile: async (path: string, data: ArrayBuffer) => {
      environment.writeFile(
        writtenByDialog.delete(path) ? "saveAs" : "overwrite",
        toName(path),
        data,
      )
    },
    readFile: async (path: string) => {
      const file = files.get(path)
      if (file !== undefined) {
        return file
      }
      // the sounds that come with the app
      const response = await fetch(`https://replay.invalid/${toName(path)}`)
      return response.arrayBuffer()
    },
    searchSoundFonts: async () => ["/sounds/A320U_drums.sf2"],
    addRecentDocument: () => {},
    getArgument: async () => null,
    // people sign in with their browser, which hands the result to the app
    openAuthWindow: async () => {
      const idToken = window.__cloud.signInFromDesktop()
      if (idToken !== null) {
        emit("onBrowserSignInCompleted", {
          credential: { providerId: "google.com", idToken, accessToken: "" },
        })
      }
    },
    authStateChanged: () => {},
    languageChanged: () => {},
    closeMainWindow: () => environment.setWindowClosed(),
  }

  Object.assign(window, {
    electronAPI: new Proxy(methods, {
      get: (_target, name) =>
        methods[String(name)] ??
        ((listener: (params?: unknown) => void) => {
          const event = String(name)
          const all = listeners.get(event) ?? new Set()
          listeners.set(event, all.add(listener))
          return () => {
            all.delete(listener)
          }
        }),
    }),
  })

  window.__desktop = {
    chooseMenu: (item) => emit(EVENTS[item]),
    openFromDesktop: (name, bytes) => {
      files.set(toPath(name), new Uint8Array(bytes).buffer)
      emit("onOpenFile", { filePath: toPath(name) })
    },
  }
}
