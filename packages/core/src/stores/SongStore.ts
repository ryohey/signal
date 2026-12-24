import {
  combineSubscription,
  Emitter,
  type Observable,
  switchSubscription,
} from "@signal-app/observable"
import { emptySong, type Song } from "../entities"

export class SongStore {
  _song = emptySong()

  readonly onSongChanged: Observable
  private readonly _onSongChanged = new Emitter()
  private readonly _onSongLoaded = new Emitter<Song>()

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

  // Notifies when a track is inserted into the current song.
  readonly subscribeTrackInserted = switchSubscription(
    this._onSongChanged.subscribe,
    () => this._song.onTrackInserted.subscribe,
  )

  // Notifies when a track of the current song is moved.
  readonly subscribeTrackMoved = switchSubscription(
    this._onSongChanged.subscribe,
    () => this._song.onTrackMoved.subscribe,
  )

  // Notifies when a new song is loaded with `load`, not when the song is
  // replaced by other means such as undo.
  readonly subscribeSongLoaded = this._onSongLoaded.subscribe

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

  // Replaces the song as a newly opened document.
  load(song: Song) {
    this.song = song
    this._onSongLoaded.emit(song)
  }

  serialize() {
    return this.song.serialize()
  }
}
