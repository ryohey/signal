export type SentMessage = { at: number; data: number[] }
export type WrittenFile = {
  how: "overwrite" | "saveAs" | "download"
  name: string
}

export type ExportedSound = {
  name: string
  seconds: number
  sampleRate: number
  channels: number
  level: number | null
}
type Data = ArrayBuffer | Uint8Array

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
  // from now on, Math.random gives the numbers that belong to the seed
  seedRandom: (seed: number) => void
  takeMessages: () => string[]
  // `reader` keeps its own place, so that it misses nothing others have read
  takeSentMessages: (reader: string) => SentMessage[]
  cancelNextFileDialog: () => void
  answerNext: (ok: boolean) => void
  sendToInput: (data: number[]) => void
  // the last audio file that was written, null until there is one
  readExportedSound: () => Promise<ExportedSound | null>
  // as if by the button of the window or of its tab
  closeWindow: () => void
  isWindowOpen: () => boolean
  // for the desktop app, see desktop.ts
  setWindowClosed: () => void
  takeFileToOpen: () => { name: string; bytes: Uint8Array } | null
  isNextFileDialogCancelled: () => boolean
  writeFile: (how: "overwrite" | "saveAs", name: string, data: Data) => void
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
  let isWindowOpen = true
  const sentMessages: SentMessage[] = []
  const positions = new Map<string, number>()
  const answers: boolean[] = []
  let exportedSound: { name: string; content: Promise<ArrayBuffer> } | null =
    null
  const errors: string[] = []

  window.addEventListener("error", (e) => errors.push(String(e.message)))
  window.addEventListener("unhandledrejection", (e) =>
    errors.push(String(e.reason)),
  )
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

  const writeFile = (how: WrittenFile["how"], name: string, data: Data) => {
    if (!isReadingBack) {
      writtenFiles.push({ how, name })
      return
    }
    savedFile = new Uint8Array(data)
    if (isRefusing) {
      throw new Error("refused by the replay")
    }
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
        write: async (data: Data) => {
          writeFile(isWritten ? "overwrite" : how, name, data)
          isWritten = true
        },
        close: async () => {},
      }),
      queryPermission: async () => "granted",
      requestPermission: async () => "granted",
    }
  }

  const isNextFileDialogCancelled = () => {
    const isCancelled = isFileDialogCancelled
    isFileDialogCancelled = false
    return isCancelled
  }

  const throwIfCancelled = () => {
    if (isNextFileDialogCancelled()) {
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

  // file dialogs that belong to a field of the page
  window.addEventListener("click", (e) => {
    const field = e.target
    if (!(field instanceof HTMLInputElement) || field.type !== "file") {
      return
    }
    e.preventDefault()
    if (isNextFileDialogCancelled()) {
      return
    }
    const dataTransfer = new DataTransfer()
    dataTransfer.items.add(new File([fileToOpen.bytes], fileToOpen.name))
    field.files = dataTransfer.files
    field.dispatchEvent(new Event("change", { bubbles: true }))
  })

  const readSound = async (
    name: string,
    content: ArrayBuffer,
  ): Promise<ExportedSound> => {
    const header = new DataView(content)
    const isWav = name.endsWith(".wav")
    const sampleRate = isWav
      ? header.getUint32(24, true)
      : [44100, 48000, 32000][(header.getUint8(2) >> 2) & 3]
    // decoding would convert to any other rate
    const context = new OfflineAudioContext(1, 1, sampleRate)
    const sound = await context.decodeAudioData(content)
    let sum = 0
    for (let channel = 0; channel < sound.numberOfChannels; channel++) {
      for (const sample of sound.getChannelData(channel)) {
        sum += sample * sample
      }
    }
    const power = sum / sound.length / sound.numberOfChannels
    return {
      name,
      seconds: Math.round(sound.duration * 100) / 100,
      sampleRate,
      channels: sound.numberOfChannels,
      level: power < 1e-10 ? null : Math.round(100 * Math.log10(power)) / 10,
    }
  }

  const click = HTMLAnchorElement.prototype.click
  HTMLAnchorElement.prototype.click = function () {
    if (this.download === "") {
      click.call(this)
    } else {
      writtenFiles.push({ how: "download", name: this.download })
      if (/\.(wav|mp3)$/.test(this.download)) {
        exportedSound = {
          name: this.download,
          content: fetch(this.href).then((response) => response.arrayBuffer()),
        }
      }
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

  type MessageHandler = ((event: { data: Uint8Array }) => void) | null
  let onInputMessage: MessageHandler = null
  let onDevicesChanged: (() => void) | null = null
  const port = (id: string, name: string) => ({
    id,
    name,
    manufacturer: "",
    state: "connected",
    connection: "open",
    open: async () => {},
    close: async () => {},
  })
  // Browsers report a change when an input is opened, which listening to it
  // does, but not the devices that are there from the start
  const input = {
    ...port("replay-input", "Test Keyboard"),
    set onmidimessage(handler: MessageHandler) {
      const isOpened = onInputMessage === null && handler !== null
      onInputMessage = handler
      if (isOpened) {
        setTimeout(() => onDevicesChanged?.(), 0)
      }
    },
  }
  const output = {
    ...port("replay-output", "Test Synthesizer"),
    send: (data: Iterable<number>, at = performance.now()) => {
      sentMessages.push({ at, data: [...data] })
    },
  }
  Object.defineProperty(navigator, "requestMIDIAccess", {
    configurable: true,
    value: async () => {
      return {
        inputs: new Map([["replay-input", input]]),
        outputs: new Map([["replay-output", output]]),
        sysexEnabled: true,
        set onstatechange(handler: () => void) {
          onDevicesChanged = handler
        },
      }
    },
  })

  window.__environment = {
    errors,
    writeFile,
    isWindowOpen: () => isWindowOpen,
    setWindowClosed: () => {
      isWindowOpen = false
    },
    closeWindow: () => {
      const event = document.createEvent("BeforeUnloadEvent")
      event.initEvent("beforeunload", false, true)
      dispatchEvent(event)
      // the desktop app asks by itself
      isWindowOpen =
        event.defaultPrevented ||
        (event.returnValue !== "" && !window.confirm("Leave site?"))
    },
    isNextFileDialogCancelled,
    takeFileToOpen: () => (isNextFileDialogCancelled() ? null : fileToOpen),
    readExportedSound: async () => {
      const sound = exportedSound
      if (sound === null) {
        return null
      }
      exportedSound = null
      return readSound(sound.name, await sound.content)
    },
    provideFile: (name, bytes) => {
      fileToOpen = { name, bytes: new Uint8Array(bytes) }
    },
    dropFile: (name, bytes) => {
      // files dropped by a script have no handle
      Object.assign(DataTransferItem.prototype, {
        getAsFileSystemHandle: async () =>
          createFileHandle(name, "overwrite", new Uint8Array(bytes)),
      })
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
    seedRandom: (seed) => {
      // mulberry32
      let state = seed
      Math.random = () => {
        state = (state + 0x6d2b79f5) | 0
        let t = Math.imul(state ^ (state >>> 15), 1 | state)
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
        return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32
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
      onInputMessage?.({ data: new Uint8Array(data) })
    },
  }
}
