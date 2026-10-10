import { atom } from "jotai"
import { atomSlice, useAtomSlice } from "jotai-slice"

const rootViewSlice = atomSlice({
  state: {
    openHelpDialog: atom<boolean>(false),
    openSignInDialog: atom<boolean>(false),
    openCloudFileDialog: atom<boolean>(false),
    openSettingDialog: atom<boolean>(false),
    openControlSettingDialog: atom<boolean>(false),
    initializeError: atom<Error | null>(null),
    openInitializeErrorDialog: atom<boolean>(false),
    openPublishDialog: atom<boolean>(false),
    openUserSettingsDialog: atom<boolean>(false),
    openDeleteAccountDialog: atom<boolean>(false),
  },
})

export const useRootView = () => useAtomSlice(rootViewSlice)
