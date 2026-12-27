import { atom } from "jotai"
import { atomSlice, useAtomSlice } from "jotai-slice"

const rootViewSlice = atomSlice({
  state: {
    openHelpDialog: atom(false),
    openSignInDialog: atom(false),
    openCloudFileDialog: atom(false),
    openVersionHistory: atom(false),
    openSettingDialog: atom(false),
    openControlSettingDialog: atom(false),
    initializeError: atom<Error | null>(null),
    openInitializeErrorDialog: atom(false),
    openPublishDialog: atom(false),
    openUserSettingsDialog: atom(false),
    openDeleteAccountDialog: atom(false),
  },
})

export const useRootView = () => useAtomSlice(rootViewSlice)
