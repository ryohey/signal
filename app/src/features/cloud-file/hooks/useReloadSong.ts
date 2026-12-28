import { useSetSong } from "../../../actions"
import { songStore } from "../../../services/services"
import { getCloudSong } from "../cloudSongs"
import { useLoadSong } from "./cloudSong"

/** Replaces the song with the one in the cloud, which may have a new name */
export const useReloadSong = () => {
  "use memo"
  const loadSong = useLoadSong()
  const setSong = useSetSong()
  return async () => {
    const id = songStore.song.cloudSongId
    const cloudSong = id === null ? null : await getCloudSong(id)
    if (cloudSong === null) {
      return
    }
    const song = await loadSong(cloudSong)
    // Another song may be open by now
    if (songStore.song.cloudSongId === id) {
      setSong(song)
    }
  }
}
