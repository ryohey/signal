import type { CloudSong } from "@signal-app/api"
import { observer } from "mobx-react-lite"
import type { FC } from "react"
import { SongListItem } from "./SongListItem.js"

export interface SongListProps {
  songs: CloudSong[]
  canEdit?: boolean
}

export const SongList: FC<SongListProps> = observer(
  ({ songs, canEdit = false }) => {
    if (songs.length === 0) {
      return <div>No songs</div>
    }

    return (
      <>
        {songs.map((song) => (
          <SongListItem key={song.id} song={song} canEdit={canEdit} />
        ))}
      </>
    )
  },
)
