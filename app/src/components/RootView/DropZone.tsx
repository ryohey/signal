import { useToast } from "dialog-hooks"
import type { FC, PropsWithChildren } from "react"
import { useSetSong } from "../../actions"
import { songFromFile } from "../../actions/songFromFile"
import { getDroppedFileHandle } from "../../helpers/getDroppedFileHandle"
import { useSongCallback } from "../../hooks/useSongCallback"
import { useLocalization } from "../../localize/useLocalization"

export const DropZone: FC<PropsWithChildren> = ({ children }) => {
  const isSaved = useSongCallback((song) => song.isSaved)
  const localized = useLocalization()
  const setSong = useSetSong()
  const toast = useToast()

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault()
  }

  const onDrop = async (e: React.DragEvent) => {
    e.preventDefault()
    // Text and links can be dropped too
    const file = e.dataTransfer.files.item(0)
    // The transfer is emptied after this event, so ask before any await
    const fileHandlePromise = getDroppedFileHandle(e.dataTransfer)
    if (file?.type !== "audio/midi" && file?.type !== "audio/mid") {
      return
    }
    if (isSaved() || window.confirm(localized["confirm-open"])) {
      try {
        const newSong = await songFromFile(file)
        newSong.fileHandle = await fileHandlePromise
        setSong(newSong)
      } catch (e) {
        toast.error((e as Error).message)
      }
    }
  }

  return (
    <div
      style={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        flexGrow: "1",
        overflow: "hidden",
      }}
      onDrop={onDrop}
      onDragOver={onDragOver}
    >
      {children}
    </div>
  )
}
