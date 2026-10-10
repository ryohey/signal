import { atom } from "jotai"
import { atomSlice, useAtomSlice } from "jotai-slice"

const eventListSlice = atomSlice({
  state: {
    open: atom<boolean>(false),
  },
})

export const useEventList = () => useAtomSlice(eventListSlice)
