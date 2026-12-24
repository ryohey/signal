import { type Song, songToMidi } from "@signal-app/core"
import { downloadBlob } from "../helpers/Downloader"
import { basename } from "../helpers/path"

export const getDownloadName = (
  song: Pick<Song, "fileHandle" | "filepath" | "name">,
) => {
  const fileName = song.fileHandle?.name || basename(song.filepath)
  if (fileName) {
    return fileName
  }
  const name = song.name.trim().replace(/[\\/:"*?<>|]/g, "_")
  return `${name || "no name"}.mid`
}

export function downloadSongAsMidi(song: Song) {
  const bytes = songToMidi(song)
  const blob = new Blob([new Uint8Array(bytes)], {
    type: "application/octet-stream",
  })
  downloadBlob(blob, getDownloadName(song))
}
