import { ObservableValue } from "@signal-app/observable"

export interface CloudSongVersion {
  /**
   * When the songs were last saved, as far as this page knows. A song of the
   * cloud that was saved later has changes that are not in the editor.
   */
  known: ReadonlyMap<string, string>
  /** What is saved now becomes known only after the answer */
  isSaving: boolean
}

export const cloudSongVersion = new ObservableValue<CloudSongVersion>({
  known: new Map(),
  isSaving: false,
})

const update = (change: Partial<CloudSongVersion>) =>
  cloudSongVersion.set({ ...cloudSongVersion.value, ...change })

export const getKnownVersion = (id: string) =>
  cloudSongVersion.value.known.get(id)

export const setKnownVersion = (id: string, updatedAt: string) =>
  update({ known: new Map(cloudSongVersion.value.known).set(id, updatedAt) })

export const whileSaving = async <T>(save: () => Promise<T>): Promise<T> => {
  update({ isSaving: true })
  try {
    return await save()
  } finally {
    update({ isSaving: false })
  }
}

/** Whether somebody else saved the song, for example an AI app */
export const isOutdated = (
  { known, isSaving }: CloudSongVersion,
  id: string,
  savedAt: string,
) => {
  const version = known.get(id)
  // Dates of the API, which sort like text
  return !isSaving && version !== undefined && version < savedAt
}
