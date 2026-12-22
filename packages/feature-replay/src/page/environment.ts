export type SentMessage = { at: number; data: number[] }
export type WrittenFile = {
  how: "overwrite" | "saveAs" | "download"
  name: string
}

export type PageEnvironment = {
  errors: string[]
  provideFile: (name: string, bytes: number[]) => void
  dropFile: (name: string, bytes: number[]) => void
  // what the app writes in the meantime is returned by readSavedFile instead
  // of being listed in takeWrittenFiles. If the file is refused, the app does
  // not take it for the file of the song.
  startReadingBack: (refuse?: boolean) => void
  readSavedFile: () => number[] | null
  takeWrittenFiles: () => WrittenFile[]
  takeMessages: () => string[]
  // `reader` keeps its own place, so that it misses nothing others have read
  takeSentMessages: (reader: string) => SentMessage[]
  cancelNextFileDialog: () => void
  answerNext: (ok: boolean) => void
  sendToInput: (data: number[]) => void
}

// Stands in for everything outside of the page: files, the clipboard, dialogs
// of the browser and MIDI devices.
//
// Runs inside the page, see runtime.ts.
export const installEnvironment = () => {
  let fileToOpen = { name: "", bytes: new Uint8Array() }
  let isReadingBack = false
  let isRefusing = false
  let savedFile: Uint8Array | null = null
  let clipboard = ""
  let writtenFiles: WrittenFile[] = []
  let messages: string[] = []
  let isFileDialogCancelled = false
  const sentMessages: SentMessage[] = []
  const positions = new Map<string, number>()
  const answers: boolean[] = []
  const errors: string[] = []

  addEventListener("error", (e) => errors.push(String(e.message)))
  addEventListener("unhandledrejection", (e) => errors.push(String(e.reason)))
  window.alert = (message) => {
    if (isRefusing) {
      isRefusing = false
      return
    }
    messages.push(String(message))
  }
  window.confirm = (message) => {
    messages.push(String(message))
    return answers.shift() ?? true
  }
  window.prompt = (message) => {
    messages.push(String(message))
    return null
  }

  const createFileHandle = (
    name: string,
    how: "overwrite" | "saveAs",
    bytes = new Uint8Array(),
  ) => {
    let isWritten = false
    return {
      kind: "file",
      name,
      getFile: async () => new File([bytes], name, { type: "audio/midi" }),
      createWritable: async () => ({
        write: async (data: ArrayBuffer | Uint8Array) => {
          if (isReadingBack) {
            savedFile = new Uint8Array(data)
            if (isRefusing) {
              throw new Error("refused by the replay")
            }
          } else {
            writtenFiles.push({ how: isWritten ? "overwrite" : how, name })
          }
          isWritten = true
        },
        close: async () => {},
      }),
      queryPermission: async () => "granted",
      requestPermission: async () => "granted",
    }
  }

  const throwIfCancelled = () => {
    if (isFileDialogCancelled) {
      isFileDialogCancelled = false
      throw new DOMException("The user aborted a request.", "AbortError")
    }
  }

  Object.assign(window, {
    showOpenFilePicker: async () => {
      throwIfCancelled()
      return [createFileHandle(fileToOpen.name, "overwrite", fileToOpen.bytes)]
    },
    showSaveFilePicker: async (options?: { suggestedName?: string }) => {
      throwIfCancelled()
      return createFileHandle(options?.suggestedName ?? "untitled", "saveAs")
    },
  })

  const click = HTMLAnchorElement.prototype.click
  HTMLAnchorElement.prototype.click = function () {
    if (this.download === "") {
      click.call(this)
    } else {
      writtenFiles.push({ how: "download", name: this.download })
    }
  }

  Object.defineProperty(navigator, "clipboard", {
    value: {
      readText: async () => clipboard,
      writeText: async (text: string) => {
        clipboard = text
      },
    },
  })

  type InputPort = {
    onmidimessage: ((event: { data: Uint8Array }) => void) | null
  }
  const port = (id: string, name: string) => ({
    id,
    name,
    manufacturer: "",
    state: "connected",
    connection: "open",
    open: async () => {},
    close: async () => {},
  })
  const input: InputPort = {
    ...port("replay-input", "Test Keyboard"),
    onmidimessage: null,
  }
  const output = {
    ...port("replay-output", "Test Synthesizer"),
    send: (data: Iterable<number>, at = performance.now()) => {
      sentMessages.push({ at, data: [...data] })
    },
  }
  Object.defineProperty(navigator, "requestMIDIAccess", {
    value: async () => {
      const access = {
        inputs: new Map([["replay-input", input]]),
        outputs: new Map([["replay-output", output]]),
        sysexEnabled: true,
        onstatechange: null as (() => void) | null,
      }
      // browsers report the devices they find right after giving access
      setTimeout(() => access.onstatechange?.(), 0)
      return access
    },
  })

  window.__environment = {
    errors,
    provideFile: (name, bytes) => {
      fileToOpen = { name, bytes: new Uint8Array(bytes) }
    },
    dropFile: (name, bytes) => {
      const dataTransfer = new DataTransfer()
      dataTransfer.items.add(
        new File([new Uint8Array(bytes)], name, { type: "audio/midi" }),
      )
      const target = document.querySelector("canvas") ?? document.body
      for (const type of ["dragenter", "dragover", "drop"]) {
        target.dispatchEvent(
          new DragEvent(type, {
            bubbles: true,
            cancelable: true,
            dataTransfer,
          }),
        )
      }
    },
    startReadingBack: (refuse = false) => {
      isRefusing = refuse
      isReadingBack = true
    },
    readSavedFile: () => {
      const file = savedFile
      if (file === null) {
        return null
      }
      savedFile = null
      isReadingBack = false
      return [...file]
    },
    takeWrittenFiles: () => {
      const files = writtenFiles
      writtenFiles = []
      return files
    },
    takeMessages: () => {
      const taken = messages
      messages = []
      return taken
    },
    takeSentMessages: (reader) => {
      const taken = sentMessages.slice(positions.get(reader) ?? 0)
      positions.set(reader, sentMessages.length)
      return taken
    },
    cancelNextFileDialog: () => {
      isFileDialogCancelled = true
    },
    answerNext: (ok) => {
      answers.push(ok)
    },
    sendToInput: (data) => {
      input.onmidimessage?.({ data: new Uint8Array(data) })
    },
  }
}
