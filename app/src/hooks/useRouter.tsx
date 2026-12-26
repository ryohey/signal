import { atom } from "jotai"
import { atomSlice, useAtomSlice } from "jotai-slice"

export type RoutePath = "/track" | "/arrange" | "/tempo" | "/vertical"

const routerSlice = atomSlice({
  state: {
    path: atom<RoutePath>("/track"),
  },
})

export const useRouter = () => useAtomSlice(routerSlice)
