import type { FC } from "react"
import { useSongSelector } from "../../hooks/useSongSelector"

export const Head: FC = () => {
  const filepath = useSongSelector((song) => song.filepath)
  const name = useSongSelector((song) => song.name)
  const isSaved = useSongSelector((song) => song.isSaved)

  const songName =
    filepath.length > 0 ? filepath : name.length > 0 ? name : "New song"

  return <title>{`${songName}${isSaved ? "" : " *"} - signal`}</title>
}
