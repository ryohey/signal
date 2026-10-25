import { atom, useAtom } from "jotai"
import { atomEffect } from "jotai-effect"
import { atomSlice, useAtomSlice } from "jotai-slice"
import { songStore } from "../../../services/services"

const state = {
  open: atom(false),
}

const trackListSlice = atomSlice({ state })

export const useTrackList = () => useAtomSlice(trackListSlice)

export function TrackListProvider({ children }: { children: React.ReactNode }) {
  useAtom(openOnSongLoadedEffectAtom)
  return <>{children}</>
}

// show the track list when a new song is loaded
const openOnSongLoadedEffectAtom = atomEffect((_get, set) =>
  songStore.subscribeSongLoaded(() => {
    set(state.open, true)
  }),
)
