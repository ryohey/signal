import { atom } from "jotai"
import { atomSlice, useAtomSlice } from "jotai-slice"
import { useEffect } from "react"
import { songStore } from "../../../services/services"

const state = {
  open: atom(false),
}

const trackListSlice = atomSlice({ state })

export const useTrackList = () => useAtomSlice(trackListSlice)

export function TrackListProvider({ children }: { children: React.ReactNode }) {
  const { setOpen } = useTrackList()

  // show the track list when a new song is loaded
  useEffect(() => songStore.subscribeSongLoaded(() => setOpen(true)), [setOpen])

  return <>{children}</>
}
