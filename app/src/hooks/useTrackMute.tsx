import type { TrackId } from "@signal-app/core"
import { atom, useStore } from "jotai"
import { atomSlice, useAtomSlice } from "jotai-slice"
import { useEffect } from "react"
import { synthGroup } from "../services/services"
import { TrackMute } from "../trackMute/TrackMute"
import { usePlayer } from "./usePlayer"
import { useSongCallback } from "./useSongCallback"

export function TrackMuteProvider({ children }: { children: React.ReactNode }) {
  const store = useStore()

  // keep the synth group's mute state in sync
  useEffect(() => {
    const sync = () => {
      synthGroup.trackMute = store.get(state.trackMute)
    }
    sync()
    return store.sub(state.trackMute, sync)
  }, [store])

  return <>{children}</>
}

export const useTrackMute = () => useAtomSlice(trackMuteSlice)

export function useToggleTrackMute() {
  const getTrackChannel = useSongCallback(
    (song, trackId: TrackId) => song.getTrack(trackId)?.channel,
  )
  const { allSoundsOffChannel } = usePlayer()
  const { mute, unmute } = useTrackMute()
  const store = useStore()

  return (trackId: TrackId) => {
    const channel = getTrackChannel(trackId)
    if (channel === undefined) {
      return
    }

    if (TrackMute.isMuted(trackId)(store.get(state.trackMute))) {
      unmute(trackId)
    } else {
      mute(trackId)
      allSoundsOffChannel(channel)
    }
  }
}

export function useToggleTrackSolo() {
  const getTrackChannel = useSongCallback(
    (song, trackId: TrackId) => song.getTrack(trackId)?.channel,
  )
  const { allSoundsOffChannel, allSoundsOffExclude } = usePlayer()
  const { solo, unsolo } = useTrackMute()
  const store = useStore()

  return (trackId: TrackId) => {
    const channel = getTrackChannel(trackId)
    if (channel === undefined) {
      return
    }

    if (TrackMute.isSolo(trackId)(store.get(state.trackMute))) {
      unsolo(trackId)
      allSoundsOffChannel(channel)
    } else {
      solo(trackId)
      allSoundsOffExclude(channel)
    }
  }
}

const state = {
  trackMute: atom<TrackMute>(TrackMute.empty),
}

const trackMuteSlice = atomSlice({
  state,
  actions: {
    mute: atom(null, (_get, set, trackId: TrackId) =>
      set(state.trackMute, TrackMute.mute(trackId)),
    ),
    unmute: atom(null, (_get, set, trackId: TrackId) =>
      set(state.trackMute, TrackMute.unmute(trackId)),
    ),
    solo: atom(null, (_get, set, trackId: TrackId) =>
      set(state.trackMute, TrackMute.solo(trackId)),
    ),
    unsolo: atom(null, (_get, set, trackId: TrackId) =>
      set(state.trackMute, TrackMute.unsolo(trackId)),
    ),
    reset: atom(null, (_get, set) => set(state.trackMute, TrackMute.empty)),
    removeTrack: atom(null, (_get, set, trackId: TrackId) =>
      set(state.trackMute, TrackMute.removeTrack(trackId)),
    ),
  },
})
