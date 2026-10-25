import {
  combineSubscription,
  Emitter,
  type Observable,
  switchSubscription,
} from "@signal-app/observable"
import { emptySong } from "../entities"

export class SongStore {
  _song = emptySong()

  readonly onSongChanged: Observable
  private readonly _onSongChanged = new Emitter()

  constructor() {
    this.onSongChanged = this._onSongChanged
  }

  // Notifies when the song is replaced or any attribute of the current song changes.
  readonly subscribeSong = combineSubscription([
    this._onSongChanged.subscribe,
    switchSubscription(
      this._onSongChanged.subscribe,
      () => this._song.subscribe,
    ),
  ])

  // Notifies when the song is replaced or its track list changes.
  readonly subscribeTracks = combineSubscription([
    this._onSongChanged.subscribe,
    switchSubscription(
      this._onSongChanged.subscribe,
      () => this._song.onTracksChanged.subscribe,
    ),
  ])

  // Notifies when a track of the current song is removed.
  readonly subscribeTrackRemoved = switchSubscription(
    this._onSongChanged.subscribe,
    () => this._song.onTrackRemoved.subscribe,
  )

  get song() {
    return this._song
  }

  set song(song) {
    if (this._song === song) {
      return
    }
    this._song = song
    this._onSongChanged.emit()
  }

  serialize() {
    return this.song.serialize()
  }
}
