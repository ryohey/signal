import {
  isRunningInElectron,
  type Song,
  songFromMidi,
  songToMidi,
} from "@signal-app/core"
import { basename } from "../helpers/path"
import { writeFile } from "../services/fs-helper"
import { useSetSong } from "./song"

// URL parameter for automation purposes used in scripts/perf/index.js
// /edit?disableFileSystem=true
export const disableFileSystem =
  new URL(window.location.href).searchParams.get("disableFileSystem") === "true"

export const hasFSAccess =
  ("chooseFileSystemEntries" in window || "showOpenFilePicker" in window) &&
  !disableFileSystem

export const useOpenFile = () => {
  const setSong = useSetSong()

  return async () => {
    let fileHandle: FileSystemFileHandle
    try {
      fileHandle = (
        await window.showOpenFilePicker({
          types: [
            {
              description: "MIDI file",
              accept: { "audio/midi": [".mid", ".midi"] },
            },
          ],
        })
      )[0]
    } catch (ex) {
      if ((ex as Error).name === "AbortError") {
        return
      }
      const msg = "An error occured trying to open the file."
      console.error(msg, ex)
      alert(msg)
      return
    }
    const file = await fileHandle.getFile()
    const song = await songFromFile(file)
    song.fileHandle = fileHandle
    setSong(song)
  }
}

export const songFromFile = async (file: File) =>
  songFromArrayBuffer(
    await file.arrayBuffer(),
    (isRunningInElectron() && window.electronAPI.getPathForFile(file)) ||
      undefined,
    file.name,
  )

// Use the file name without extension as the song title
const getNameFromPathOrName = (pathOrName: string) => {
  return basename(pathOrName)?.replace(/\.[^/.]+$/, "") ?? ""
}

export const songFromArrayBuffer = (
  content: ArrayBuffer,
  filePath?: string,
  name?: string,
) => {
  const song = songFromMidi(new Uint8Array(content))
  const pathOrName = filePath ?? name
  if (song.name.length === 0 && pathOrName) {
    // Use the file name without extension as the song title
    song.name = getNameFromPathOrName(pathOrName)
  }
  if (filePath) {
    song.filepath = filePath
  }
  song.isSaved = true
  return song
}

export const saveFile = async (song: Song) => {
  const fileHandle = song.fileHandle
  if (fileHandle === null) {
    return saveFileAs(song)
  }

  return saveToHandle(song, fileHandle)
}

const saveToHandle = async (song: Song, handle: FileSystemFileHandle) => {
  let changed = false
  const unsubscribe = song.onContentChanged.subscribe(() => {
    changed = true
  })
  try {
    await writeFile(handle, songToMidi(song).buffer as ArrayBuffer)
    if (changed) {
      return false
    }
    if (handle !== song.fileHandle) {
      song.fileHandle = handle
      song.name = getNameFromPathOrName(handle.name)
    }
    song.isSaved = true
    return true
  } catch (error) {
    console.error(error)
    alert("Unable to save file.")
    return false
  } finally {
    unsubscribe()
  }
}

const pickSaveHandle = async () => {
  let fileHandle: FileSystemFileHandle
  try {
    fileHandle = await window.showSaveFilePicker({
      types: [
        {
          description: "MIDI file",
          accept: { "audio/midi": [".mid"] },
        },
      ],
    })
  } catch (ex) {
    if ((ex as Error).name === "AbortError") {
      return null
    }
    const msg = "An error occured trying to open the file."
    console.error(msg, ex)
    alert(msg)
    return null
  }
  return fileHandle
}

// Writes the song to a file that the user picks. Returns null when nothing was
// written. The song itself is left alone.
export const exportFile = async (
  song: Song,
): Promise<FileSystemFileHandle | null> => {
  const fileHandle = await pickSaveHandle()
  if (!fileHandle) {
    return null
  }
  try {
    const data = songToMidi(song).buffer as ArrayBuffer
    await writeFile(fileHandle, data)
    return fileHandle
  } catch (ex) {
    const msg = "Unable to save file."
    console.error(msg, ex)
    alert(msg)
    return null
  }
}

export const saveFileAs = async (song: Song) => {
  const fileHandle = await pickSaveHandle()
  if (!fileHandle) {
    return false
  }
  return saveToHandle(song, fileHandle)
}
