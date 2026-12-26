import type { Song, SongStore } from "@signal-app/core"
import {
  combineSubscription,
  Emitter,
  type Observable,
  switchSubscription,
} from "@signal-app/observable"
import {
  type InstrumentKey,
  isRhythmChannel,
  type Player,
  type SoundFontSynth,
} from "@signal-app/player"
import { type InstrumentReference, SF1NotFoundError } from "@signal-app/sf1"
import { uniqBy } from "lodash-es"
import type { SF1InstrumentFiles } from "./SF1InstrumentFiles"

type SongInstrument = InstrumentKey & { reference: InstrumentReference }

export interface SF1LoadFailure {
  reference: InstrumentReference
  // false when the registry can't be reached, for example
  isNotFound: boolean
}

const idOf = ({ sha256, isDrum }: InstrumentKey) => `${sha256}:${isDrum}`

const getInstruments = (song: Song): SongInstrument[] =>
  uniqBy(
    song.tracks.flatMap(({ channel, sf1References }) =>
      channel === undefined
        ? []
        : sf1References.map((reference) => ({
            sha256: reference.sha256,
            isDrum: isRhythmChannel(channel),
            reference,
          })),
    ),
    idOf,
  )

/**
 * Loads the sf1 instruments of the song into the synth, when a song is opened
 * and when an instrument is added to it. Until then, and if that fails, the
 * program changes of the song play.
 */
export class SF1InstrumentLoader {
  private readonly loading = new Set<string>()
  // Not tried again until a song is opened, or retry()
  private readonly failed = new Set<string>()
  private pending: Promise<void> = Promise.resolve()
  private readonly _onFailed = new Emitter<readonly SF1LoadFailure[]>()

  readonly onFailed: Observable<readonly SF1LoadFailure[]> = this._onFailed

  constructor(
    private readonly songStore: Pick<
      SongStore,
      "song" | "subscribeTracks" | "subscribeSongLoaded"
    >,
    private readonly files: Pick<SF1InstrumentFiles, "get">,
    private readonly synth: Pick<
      SoundFontSynth,
      "hasInstrument" | "loadInstrument" | "removeInstrumentsExcept"
    >,
    private readonly player: Pick<Player, "restoreState">,
  ) {}

  start() {
    const { songStore } = this
    songStore.subscribeSongLoaded(() => {
      this.failed.clear()
      this.synth
        .removeInstrumentsExcept(getInstruments(songStore.song))
        .catch(console.error)
      this.update()
    })
    combineSubscription([
      songStore.subscribeTracks,
      switchSubscription(songStore.subscribeTracks, () =>
        combineSubscription(
          songStore.song.tracks.flatMap((track) => [
            track.onPatchEventsChanged.subscribe,
            track.onChannelChanged.subscribe,
          ]),
        ),
      ),
    ])(() => this.update())
    this.update()
  }

  /** Tries again what has failed, for when the source of the files changes */
  retry() {
    this.failed.clear()
    this.update()
  }

  /** Waits until the instruments of the song are loaded, or have failed. */
  async whenLoaded(): Promise<void> {
    while (this.loading.size > 0) {
      await this.pending
    }
  }

  private update() {
    const instruments = getInstruments(this.songStore.song).filter(
      (i) =>
        !this.synth.hasInstrument(i) &&
        !this.loading.has(idOf(i)) &&
        !this.failed.has(idOf(i)),
    )
    if (instruments.length > 0) {
      const load = this.load(instruments)
      this.pending = Promise.all([this.pending, load]).then(() => {})
    }
  }

  private async load(instruments: readonly SongInstrument[]) {
    instruments.forEach((i) => this.loading.add(idOf(i)))
    const failures = await Promise.all(
      instruments.map(async (instrument): Promise<SF1LoadFailure | null> => {
        try {
          await this.synth.loadInstrument(
            instrument,
            await this.files.get(instrument.reference),
          )
          return null
        } catch (e) {
          console.warn("Failed to load an sf1 instrument", e)
          this.failed.add(idOf(instrument))
          return {
            reference: instrument.reference,
            isNotFound: e instanceof SF1NotFoundError,
          }
        }
      }),
    )
    instruments.forEach((i) => this.loading.delete(idOf(i)))

    if (failures.includes(null)) {
      // Loading resets the channels of the synth, and they do not know the
      // instruments yet
      this.player.restoreState()
    }
    // Another song may be open by now
    const current = new Set(getInstruments(this.songStore.song).map(idOf))
    const currentFailures = failures.filter(
      (f, i) => f !== null && current.has(idOf(instruments[i])),
    ) as SF1LoadFailure[]
    if (currentFailures.length > 0) {
      this._onFailed.emit(uniqBy(currentFailures, (f) => f.reference.sha256))
    }
  }
}
