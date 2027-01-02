import { isRunningInElectron } from "@signal-app/core"
import { combineSubscription, switchSubscription } from "@signal-app/observable"
import { withCloudSongId } from "../helpers/songUrl"
import { autoSaveService, midiRecorder, player, songStore } from "./services"

export const registerReactions = () => {
  // disable seeking while recording
  midiRecorder.onIsRecordingChanged.subscribe(() => {
    player.disableSeek = midiRecorder.isRecording
  })

  // stop recording when stop player
  player.onIsPlayingChanged.subscribe(() => {
    if (!player.isPlaying) {
      midiRecorder.stop()
    }
  })

  // Play the loop of the song. Whether it is turned on is up to the player.
  combineSubscription([
    songStore.onSongChanged.subscribe,
    switchSubscription(
      songStore.onSongChanged.subscribe,
      () => songStore.song.onLoopChanged.subscribe,
    ),
  ])(() => {
    const { loop } = songStore.song
    player.loop = loop && { ...loop, enabled: player.loop?.enabled ?? false }
  })

  // Watch for song changes and set the auto-save flag
  switchSubscription(
    songStore.onSongChanged.subscribe,
    () => songStore.song.onIsSavedChanged.subscribe,
  )(() => {
    if (!songStore.song.isSaved) {
      autoSaveService.onSongChanged()
    }
  })

  // Keep the address of the open cloud song in the address bar, so that it can
  // be bookmarked and survives a reload
  if (!isRunningInElectron()) {
    combineSubscription([
      songStore.onSongChanged.subscribe,
      switchSubscription(
        songStore.onSongChanged.subscribe,
        () => songStore.song.onCloudSongIdChanged.subscribe,
      ),
    ])(() => {
      const { href } = window.location
      const newHref = withCloudSongId(href, songStore.song.cloudSongId)
      if (newHref !== href) {
        // Not window.history.replaceState, which Google Analytics replaces to
        // count page views. It would send the ID of the song.
        History.prototype.replaceState.call(
          window.history,
          window.history.state,
          "",
          newHref,
        )
      }
    })
  }
}
