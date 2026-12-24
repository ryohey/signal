import type { SongStore } from "@signal-app/core"
import { downloadSongAsMidi } from "../midi/downloadSongAsMidi"
import type { AutoSaveService } from "../services/AutoSaveService"

export const saveSong = ({
  songStore,
  autoSaveService,
}: {
  songStore: Pick<SongStore, "song">
  autoSaveService: Pick<AutoSaveService, "onUserExplicitAction">
}) => {
  const { song } = songStore
  song.isSaved = true
  autoSaveService.onUserExplicitAction()
  downloadSongAsMidi(song)
}
