import { atomWithStorage, createJSONStorage } from "jotai/utils"

export type MouseMode = "pencil" | "selection"

/**
 * The selected tool of an editor, kept across sessions.
 */
export const mouseModeAtom = (key: string) => {
  // Without subscribe, choosing a tool does not change it in other open tabs
  const { subscribe: _, ...storage } = createJSONStorage<MouseMode>()
  return atomWithStorage<MouseMode>(key, "pencil", storage, {
    getOnInit: true,
  })
}
