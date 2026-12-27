import styled from "@emotion/styled"
import type { FC, PropsWithChildren } from "react"
import { useSetSong } from "../../actions"
import { songFromFile } from "../../actions/songFromFile"
import { getDroppedFileHandle } from "../../helpers/getDroppedFileHandle"
import { useSongCallback } from "../../hooks/useSongCallback"
import { useLocalization } from "../../localize/useLocalization"

const Container = styled.div`
  height: 100%;
  display: flex;
  flex-direction: column;
  flex-grow: 1;
  overflow: hidden;
`

export const DropZone: FC<PropsWithChildren> = ({ children }) => {
  const isSaved = useSongCallback((song) => song.isSaved)
  const localized = useLocalization()
  const setSong = useSetSong()

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault()
  }

  const onDrop = async (e: React.DragEvent) => {
    e.preventDefault()
    const file = e.dataTransfer.files[0]
    // The transfer is emptied after this event, so ask before any await
    const fileHandlePromise = getDroppedFileHandle(e.dataTransfer)
    if (file.type !== "audio/midi" && file.type !== "audio/mid") {
      return
    }
    if (isSaved() || window.confirm(localized["confirm-open"])) {
      const newSong = await songFromFile(file)
      newSong.fileHandle = await fileHandlePromise
      setSong(newSong)
    }
  }

  return (
    <Container onDrop={onDrop} onDragOver={onDragOver}>
      {children}
    </Container>
  )
}
