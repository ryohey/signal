import { atom, useAtomValue, useSetAtom } from "jotai"

export type RoutePath = "/track" | "/arrange" | "/tempo"

export function useRouter() {
  "use no memo"
  return {
    get path() {
      return useAtomValue(pathAtom)
    },
    setPath: useSetAtom(pathAtom),
  }
}

// atoms
const pathAtom = atom<RoutePath>("/track")
