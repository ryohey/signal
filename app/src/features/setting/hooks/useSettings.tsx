import { atomWithStorage } from "jotai/utils"
import { focusAtom } from "jotai-optics"
import { atomSlice, useAtomSlice } from "jotai-slice"
import type { Language } from "../../../localize/useLocalization"
import type { ThemeType } from "../../../theme/Theme"

// atoms with storage
const settingStorageAtom = atomWithStorage<{
  language: Language | null
  showNoteLabels: boolean
}>("SettingStore", {
  language: null,
  showNoteLabels: true,
})
const themeStorageAtom = atomWithStorage<{
  themeType: ThemeType
}>("ThemeStore", {
  themeType: "dark",
})

const settingsSlice = atomSlice({
  state: {
    language: focusAtom(settingStorageAtom, (optic) => optic.prop("language")),
    showNoteLabels: focusAtom(settingStorageAtom, (optic) =>
      optic.prop("showNoteLabels"),
    ),
    themeType: focusAtom(themeStorageAtom, (optic) => optic.prop("themeType")),
  },
})

export const useSettings = () => useAtomSlice(settingsSlice)
