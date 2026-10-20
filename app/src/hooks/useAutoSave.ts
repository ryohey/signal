import { useSetSong } from "../actions"
import { autoSaveService } from "../services/services"

export function useAutoSave() {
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
