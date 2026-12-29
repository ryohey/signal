import {
  combineSubscription,
  Emitter,
  type Observable,
  ObservableValue,
  switchSubscription,
} from "@signal-app/observable"
import type { PlayerEvent } from "@signal-app/player"
import type { Range } from "../geometry/Range"
import { Measure } from "../measure/Measure"
import { Track, type TrackId } from "../track"
import { emptyTrack } from "../track/TrackFactory"
import { collectAllEvents } from "./collectAllEvents"
import { Loop } from "./Loop"

const END_MARGIN = 480 * 30
const DEFAULT_TIME_BASE = 480

type SerializedSong = {
  tracks?: unknown[]
  name?: string
  filepath?: string
  timebase?: number
  lastTrackId?: number
  isSaved?: boolean
  loop?: Loop | null
}

export class Song {
  private readonly _tracks = new ObservableValue<readonly Track[]>([])
  private readonly _conductorTrack = new ObservableValue<Track | undefined>(
    undefined,
  )
  private readonly _trackIds = new ObservableValue<readonly TrackId[]>([])
  private readonly _filepath = new ObservableValue<string>("")
  private readonly _timebase = new ObservableValue<number>(DEFAULT_TIME_BASE)
  private readonly _name = new ObservableValue<string>("")
  private readonly _loop = new ObservableValue<Loop | null>(null)
  fileHandle: FileSystemFileHandle | null = null
  private readonly _cloudSongId = new ObservableValue<string | null>(null)
  private readonly _isSaved = new ObservableValue<boolean>(true)

  private lastTrackId = 0
  private readonly _measures = new ObservableValue<Measure[]>([])
  private readonly _onContentChanged = new Emitter()
  private readonly _onEndOfSongChanged = new Emitter()
  private readonly _onTrackRemoved = new Emitter<TrackRemovedEvent>()
  private readonly _onTrackInserted = new Emitter<TrackInsertedEvent>()
  private readonly _onTrackMoved = new Emitter<TrackMovedEvent>()

  // Notifies when any song-level attribute changes. Track events are not included.
  readonly subscribe = combineSubscription([
    this._tracks.onChanged.subscribe,
    this._conductorTrack.onChanged.subscribe,
    this._filepath.onChanged.subscribe,
    this._timebase.onChanged.subscribe,
    this._name.onChanged.subscribe,
    this._loop.onChanged.subscribe,
    this._cloudSongId.onChanged.subscribe,
    this._isSaved.onChanged.subscribe,
    this._measures.onChanged.subscribe,
    this._onEndOfSongChanged.subscribe,
  ])

  private allEventsCache: readonly PlayerEvent[] = []
  private isAllEventsCacheDirty = true

  private unsubscribeSubscriptions: (() => void) | null = null

  constructor() {
    this.setupSubscriptions()
  }

  private setupSubscriptions() {
    this.unsubscribeSubscriptions?.()

    const subscriptions = [
      // when name, loop, tracks, or timebase changes, mark the song as unsaved
      combineSubscription([
        this.onNameChanged.subscribe,
        this.onLoopChanged.subscribe,
        this.onTracksChanged.subscribe,
        this.onTimebaseChanged.subscribe,
        switchSubscription(this.onTracksChanged.subscribe, () =>
          combineSubscription(
            this.tracks.map(
              (track) => track.onAnyChangeIncludingEvents.subscribe,
            ),
          ),
        ),
      ])(() => {
        this._isSaved.set(false)
        this._onContentChanged.emit()
      }),
      // when tracks change, update the snapshot
      this.onTracksChanged.subscribe(() => {
        this._trackIds.set(this.tracks.map((t) => t.id))
        this.refreshConductorTrack()
      }),
      // when timebase or conductor track changes, update measures
      combineSubscription([
        this.onTimebaseChanged.subscribe,
        this.onConductorTrackChanged.subscribe,
        switchSubscription(
          this.onConductorTrackChanged.subscribe,
          () => this.conductorTrack?.onTimeSignatureEventsChanged.subscribe,
        ),
      ])(() => {
        this.updateMeasures()
      }),
      // when each track's endOfTrack changes, update endOfSong
      switchSubscription(this.onTracksChanged.subscribe, () =>
        combineSubscription(
          this.tracks.map((track) => track.onEndOfTrackChanged.subscribe),
        ),
      )(() => {
        this._onEndOfSongChanged.emit()
      }),
      // when each track's isConductorTrack changes, refresh conductor track
      switchSubscription(this.onTracksChanged.subscribe, () =>
        combineSubscription(
          this.tracks.map((track) => track.onIsConductorTrackChanged.subscribe),
        ),
      )(() => {
        this.refreshConductorTrack()
      }),
      switchSubscription(this.onTracksChanged.subscribe, () =>
        combineSubscription(
          this.tracks.map(
            (track) => track.onAnyChangeIncludingEvents.subscribe,
          ),
        ),
      )(() => {
        this.isAllEventsCacheDirty = true
      }),
    ]

    this.unsubscribeSubscriptions = () => {
      subscriptions.forEach((unsubscribe) => unsubscribe())
    }

    this._trackIds.set(this.tracks.map((t) => t.id))
    this.refreshConductorTrack()
  }

  private updateMeasures() {
    const timeSignatures = this.conductorTrack?.timeSignatureEvents ?? []
    this._measures.set(
      Measure.fromTimeSignatures(timeSignatures, this.timebase),
    )
  }

  private refreshConductorTrack() {
    this._conductorTrack.set(this.tracks.find((t) => t.isConductorTrack))
  }

  private afterDeserialize() {
    this.setupSubscriptions()
  }

  private generateTrackId(): TrackId {
    return this.lastTrackId++ as TrackId
  }

  insertTrack(t: Track, index: number) {
    // 最初のトラックは Conductor Track なので channel を設定しない
    if (t.channel === undefined && this.tracks.length > 0) {
      t.channel = t.channel || this.tracks.length - 1
    }
    t.id = this.generateTrackId()
    const tracks = [...this.tracks]
    tracks.splice(index, 0, t)
    this.tracks = tracks
    this._onTrackInserted.emit({ trackId: t.id, index })
  }

  addTrack(t: Track) {
    this.insertTrack(t, this.tracks.length)
  }

  // The last non-conductor track cannot be removed because the song needs at least one.
  canRemoveTrack(id: TrackId): boolean {
    return (
      this.tracks.some((t) => t.id === id) &&
      this.tracks.filter((t) => !t.isConductorTrack).length > 1
    )
  }

  // Returns null if the track cannot be removed.
  removeTrack(id: TrackId): { lastTrackIndex: number } | null {
    if (!this.canRemoveTrack(id)) {
      return null
    }
    const index = this.tracks.findIndex((t) => t.id === id)
    this.tracks = this.tracks.filter((t) => t.id !== id)
    this._onTrackRemoved.emit({ trackId: id, index })
    return { lastTrackIndex: this.tracks.length - 1 }
  }

  // Moves the track to the position of `overId`.
  moveTrack(id: TrackId, overId: TrackId) {
    const from = this.tracks.findIndex((t) => t.id === id)
    const to = this.tracks.findIndex((t) => t.id === overId)
    if (from === -1 || to === -1) {
      return
    }
    const tracks = [...this.tracks]
    const [track] = tracks.splice(from, 1)
    tracks.splice(to, 0, track)
    this.tracks = tracks
    this._onTrackMoved.emit({ trackId: id, from, to })
  }

  addNewTrack() {
    this.addTrack(emptyTrack(this.nextChannel()))
  }

  insertNewTrack(index: number) {
    this.insertTrack(emptyTrack(this.nextChannel()), index)
  }

  // Inserts a copy of the track right after it.
  duplicateTrack(id: TrackId) {
    const index = this.tracks.findIndex((t) => t.id === id)
    if (index === -1) {
      return
    }
    const newTrack = this.tracks[index].clone()
    newTrack.channel = undefined
    this.insertTrack(newTrack, index + 1)
  }

  private nextChannel() {
    return Math.min(this.tracks.length - 1, 0xf)
  }

  get tracks(): readonly Track[] {
    return this._tracks.value
  }

  private set tracks(value: readonly Track[]) {
    this._tracks.set(value)
  }

  get onTracksChanged(): Observable {
    return this._tracks.onChanged
  }

  get conductorTrack(): Track | undefined {
    return this._conductorTrack.value
  }

  get onConductorTrackChanged(): Observable {
    return this._conductorTrack.onChanged
  }

  get name(): string {
    return this._name.value
  }

  set name(value: string) {
    this._name.set(value)
  }

  get onNameChanged(): Observable {
    return this._name.onChanged
  }

  // The part to repeat. It is saved with the song. Whether playback repeats it
  // now is up to the player.
  get loop(): Loop | null {
    return this._loop.value
  }

  set loop(value: Loop | null) {
    if (value?.begin === this.loop?.begin && value?.end === this.loop?.end) {
      return
    }
    this._loop.set(value)
  }

  get onLoopChanged(): Observable {
    return this._loop.onChanged
  }

  setLoopBegin(tick: number) {
    this.loop = Loop.withBegin(this.loop, tick)
  }

  setLoopEnd(tick: number) {
    this.loop = Loop.withEnd(this.loop, tick)
  }

  get timebase(): number {
    return this._timebase.value
  }

  set timebase(value: number) {
    this._timebase.set(value)
  }

  get onTimebaseChanged(): Observable {
    return this._timebase.onChanged
  }

  get filepath(): string {
    return this._filepath.value
  }

  set filepath(value: string) {
    this._filepath.set(value)
  }

  get onFilepathChanged(): Observable {
    return this._filepath.onChanged
  }

  get isSaved(): boolean {
    return this._isSaved.value
  }

  set isSaved(value: boolean) {
    this._isSaved.set(value)
  }

  get onIsSavedChanged(): Observable {
    return this._isSaved.onChanged
  }

  // Notifies when the name, the loop, the tracks with their events, or the timebase
  // changes: everything that makes the song unsaved. An edit that writes the
  // values already there notifies too.
  get onContentChanged(): Observable {
    return this._onContentChanged
  }

  get cloudSongId(): string | null {
    return this._cloudSongId.value
  }

  set cloudSongId(value: string | null) {
    this._cloudSongId.set(value)
  }

  get onCloudSongIdChanged(): Observable {
    return this._cloudSongId.onChanged
  }

  get onMeasuresChanged(): Observable {
    return this._measures.onChanged
  }

  // Updated only when the track list changes, so it can be returned from a selector.
  get trackIds(): readonly TrackId[] {
    return this._trackIds.value
  }

  getTrack(id: TrackId): Track | undefined {
    return this.tracks.find((t) => t.id === id)
  }

  get measures(): Measure[] {
    return this._measures.value
  }

  get endOfSong(): number {
    const eos = Math.max(...this.tracks.map((t) => t.endOfTrack))
    return (eos ?? 0) + END_MARGIN
  }

  get onEndOfSongChanged(): Observable {
    return this._onEndOfSongChanged
  }

  // Notifies after removeTrack removes a track, with the index it had.
  get onTrackRemoved(): Observable<TrackRemovedEvent> {
    return this._onTrackRemoved
  }

  // Notifies after insertTrack (and addTrack, insertNewTrack, duplicateTrack) inserts a track.
  get onTrackInserted(): Observable<TrackInsertedEvent> {
    return this._onTrackInserted
  }

  // Notifies after moveTrack moves a track.
  get onTrackMoved(): Observable<TrackMovedEvent> {
    return this._onTrackMoved
  }

  // Moves everything from `tick` on later, in every track, and the loop.
  insertTime(tick: number, duration: number) {
    this.tracks.forEach((t) => t.insertTime(tick, duration))
    this.loop = this.loop && Loop.insertTime(this.loop, tick, duration)
    this.updateEndOfSong()
  }

  // Cuts the range out of every track and the loop. See the mutation for what is kept.
  deleteTime(range: Range) {
    this.tracks.forEach((t) => t.deleteTime(range))
    this.loop = this.loop && Loop.deleteTime(this.loop, range)
    this.updateEndOfSong()
  }

  // The same, but nothing in the range is kept, not even settings such as the
  // tempo, unless the range is at the start of the song. Notes that start
  // before the range keep their length.
  deleteTimeWithAllEvents(range: Range) {
    this.tracks.forEach((t) => t.deleteTimeWithAllEvents(range))
    this.loop = this.loop && Loop.deleteTime(this.loop, range)
    this.updateEndOfSong()
  }

  updateEndOfSong() {
    this.tracks.forEach((t) => t.updateEndOfTrack())
  }

  get allEvents() {
    if (!this.isAllEventsCacheDirty) {
      return this.allEventsCache
    }
    this.allEventsCache = collectAllEvents(this.tracks)
    this.isAllEventsCacheDirty = false
    return this.allEventsCache
  }

  serialize() {
    return {
      tracks: this.tracks.map((track) => track.serialize()),
      name: this.name,
      filepath: this.filepath,
      timebase: this.timebase,
      lastTrackId: this.lastTrackId,
      isSaved: this.isSaved,
      loop: this.loop,
    }
  }

  static deserialize(json: unknown): Song {
    const serialized = (json ?? {}) as SerializedSong
    const song = new Song()
    song.tracks = (serialized.tracks ?? []).map((track) =>
      Track.deserialize(track),
    )
    song.name = serialized.name ?? ""
    song.filepath = serialized.filepath ?? ""
    song.timebase = serialized.timebase ?? DEFAULT_TIME_BASE
    song.loop = serialized.loop ?? null
    song.lastTrackId = serialized.lastTrackId ?? 0
    song.isSaved = serialized.isSaved ?? true
    song.afterDeserialize()
    return song
  }
}

export interface TrackRemovedEvent {
  trackId: TrackId
  // Index of the removed track in the track list before the removal
  index: number
}

export interface TrackInsertedEvent {
  trackId: TrackId
  // Index of the inserted track in the track list after the insertion
  index: number
}

export interface TrackMovedEvent {
  trackId: TrackId
  // Index of the moved track before and after the move
  from: number
  to: number
}
