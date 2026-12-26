import { combineSubscription, switchSubscription } from "@signal-app/observable"
import { useDerivedValue } from "../../../hooks/useDerivedValue"
import { songStore } from "../../../services/services"
import { getVerticalTracks } from "../entities/VerticalTrack"

const subscribe = combineSubscription([
  songStore.subscribeTracks,
  switchSubscription(songStore.subscribeTracks, () =>
    combineSubscription(
      songStore.song.tracks.map((track) =>
        combineSubscription([track.subscribe, track.onEventsChanged.subscribe]),
      ),
    ),
  ),
])

const getTracks = () => getVerticalTracks(songStore.song)

export function useVerticalTracks() {
  return useDerivedValue(subscribe, getTracks)
}
