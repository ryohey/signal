import { useEffect, useState, useSyncExternalStore } from "react"
import { useAuth } from "../../../hooks/useAuth"
import { useSongSelector } from "../../../hooks/useSongSelector"
import { cloud } from "../../../services/cloud"
import { cloudSongVersion, isOutdated } from "../cloudSongVersion"

const useSavedAt = (): { id: string; savedAt: string } | null => {
  const { account } = useAuth()
  const accountId = account?.id ?? null
  const id = useSongSelector((song) => song.cloudSongId)
  const [saved, setSaved] = useState<{ id: string; savedAt: string } | null>(
    null,
  )

  useEffect(() => {
    if (id === null || accountId === null) {
      return
    }
    return cloud?.watchSong(
      id,
      (savedAt) => setSaved({ id, savedAt }),
      // The song still works, and saving it finds out about changes too
      (e) => console.warn("Failed to watch the song", e),
    )
  }, [id, accountId])

  return saved?.id === id ? saved : null
}

/**
 * When somebody else saved the open song, for example an AI app or another tab:
 * the date of that. null while the editor has the newest version.
 */
export const useCloudSongUpdate = (): string | null => {
  const saved = useSavedAt()
  const version = useSyncExternalStore(
    cloudSongVersion.onChanged.subscribe,
    () => cloudSongVersion.value,
  )
  return saved !== null && isOutdated(version, saved.id, saved.savedAt)
    ? saved.savedAt
    : null
}
