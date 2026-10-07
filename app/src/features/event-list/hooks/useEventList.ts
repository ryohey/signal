import { atom, useAtomValue, useSetAtom } from "jotai"

export function useEventList() {
  "use no memo"
  return {
    get isOpen() {
      return useAtomValue(showEventListAtom)
    },
    setOpen: useSetAtom(showEventListAtom),
  }
}

// atoms
const showEventListAtom = atom<boolean>(false)
