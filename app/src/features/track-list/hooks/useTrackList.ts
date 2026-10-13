import type { TrackId } from "@signal-app/core"
import { atom, useAtomValue, useSetAtom } from "jotai"
import { useCallback } from "react"
import { useHistory } from "../../../hooks/useHistory"
import { useSongCallback } from "../../../hooks/useSongCallback"
import { useSongSelector } from "../../../hooks/useSongSelector"

export function useTrackList() {
  "use no memo"
  const addNewTrack = useSongCallback((song) => song.addNewTrack())
  const moveTrack = useSongCallback((song, id: TrackId, overId: TrackId) =>
    song.moveTrack(id, overId),
  )
  const allTrackIds = useSongSelector((song) => song.trackIds)
  const conductorTrackId = useSongSelector((song) => song.conductorTrack?.id)
  const trackIds = allTrackIds.filter((id) => id !== conductorTrackId)
  const { pushHistory } = useHistory()

  return {
    get isOpen() {
      return useAtomValue(isOpenAtom)
    },
    setOpen: useSetAtom(isOpenAtom),
    trackIds,
    moveTrack: useCallback(
      (id: TrackId, overId: TrackId) => {
        moveTrack(id, overId)
      },
      [moveTrack],
    ),
    addTrack: useCallback(() => {
      pushHistory()
      addNewTrack()
    }, [pushHistory, addNewTrack]),
  }
}

// atoms
const isOpenAtom = atom(false)
