import { atom } from "jotai"
import { atomSlice, useAtomSlice } from "jotai-slice"

const trackListSlice = atomSlice({
  state: {
    open: atom(false),
  },
})

export const useTrackList = () => useAtomSlice(trackListSlice)
