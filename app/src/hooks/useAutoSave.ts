import { useSetSong } from "../actions"
import { useStores } from "./useStores"

export function useAutoSave() {
  "use memo"
  const { autoSaveService } = useStores()
  const setSong = useSetSong()

  return {
    onUserExplicitAction: autoSaveService.onUserExplicitAction,
    shouldShowAutoSaveDialog: () => {
      return (
        autoSaveService.getShouldOfferRestore() &&
        autoSaveService.hasAutoSavedSong()
      )
    },
    restoreAutoSave: () => {
      const restoredSong = autoSaveService.restore()
      if (restoredSong) {
        setSong(restoredSong)
        autoSaveService.clearAutoSave()
      }
    },
    getLastSaveTime: autoSaveService.getLastSaveTime,
  }
}
