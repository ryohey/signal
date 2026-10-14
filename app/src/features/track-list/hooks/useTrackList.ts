import { atom, useAtomValue, useSetAtom } from "jotai"

export function useTrackList() {
  "use no memo"
  return {
    get isOpen() {
      return useAtomValue(isOpenAtom)
    },
    setOpen: useSetAtom(isOpenAtom),
  }
}

// atoms
const isOpenAtom = atom(false)
