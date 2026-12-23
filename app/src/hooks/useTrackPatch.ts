import type { Patch, Track, TrackId } from "@signal-app/core"
import { combineSubscription, switchSubscription } from "@signal-app/observable"
import { useSyncExternalStore } from "react"
import { player, songStore } from "../services/services"

// Snapshots are compared by identity, so the patch is packed into one number
// (each value is 7 bits) instead of a new object.
const packPatch = (track: Track | undefined, tick: number) => {
  const { programNumber, bankMSB, bankLSB } = track?.getPatch(tick) ?? {
    programNumber: 0,
    bankMSB: 0,
    bankLSB: 0,
  }
  return programNumber | (bankMSB << 7) | (bankLSB << 14)
}

const unpackPatch = (packed: number): Patch => ({
  programNumber: packed & 0x7f,
  bankMSB: (packed >> 7) & 0x7f,
  bankLSB: (packed >> 14) & 0x7f,
})

const subscribePatchEvents = (trackId: TrackId) =>
  combineSubscription([
    songStore.subscribeTracks,
    switchSubscription(
      songStore.subscribeTracks,
      () => songStore.song.getTrack(trackId)?.onPatchEventsChanged.subscribe,
    ),
  ])

// Patch of the track at the current playback position.
// Re-renders only when the patch changes, not on every position update.
export function useTrackPatch(trackId: TrackId): Patch {
  const subscribe = (listener: () => void) =>
    combineSubscription([
      player.onPositionChanged.subscribe,
      subscribePatchEvents(trackId),
    ])(listener)

  return unpackPatch(
    useSyncExternalStore(subscribe, () =>
      packPatch(songStore.song.getTrack(trackId), player.position),
    ),
  )
}

// Patch of the track at the tick.
export function useTrackPatchAt(trackId: TrackId, tick: number): Patch {
  const subscribe = (listener: () => void) =>
    subscribePatchEvents(trackId)(listener)

  return unpackPatch(
    useSyncExternalStore(subscribe, () =>
      packPatch(songStore.song.getTrack(trackId), tick),
    ),
  )
}
