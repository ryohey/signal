import {
  type IncompleteMeasure,
  isTimeSignatureEvent,
  Measure,
  Range,
  type Track,
  type TrackEventOf,
  timeSignatureMidiEvent,
} from "@signal-app/core"
import type { Unsubscribe } from "@signal-app/observable"
import type { TimeSignatureEvent } from "midifile-ts"
import type { TimeSignatureItem } from "./entities"

export interface RulerSong {
  measures: readonly Measure[]
  timebase: number
  insertTime(tick: number, duration: number): void
  deleteTime(range: Range): void
}

// Time signatures live on the conductor track, but where a measure starts
// depends on song-wide values (timebase and every time signature before it),
// so the editor wraps the song rather than a single track.
export class SongRulerEditor {
  constructor(
    private readonly song: RulerSong,
    private readonly conductorTrack: Track,
  ) {}

  getTimeSignatures = (): readonly TimeSignatureItem[] =>
    this.conductorTrack.timeSignatureEvents

  getMeasureStartTick = (tick: number): number =>
    Measure.getMeasureStart(this.song.measures, tick, this.song.timebase).tick

  hasTimeSignatureAt = (tick: number): boolean =>
    this.getTimeSignatures().some((e) => e.tick === tick)

  // Snaps to the start of the measure containing `tick`. Returns null when a
  // time signature already exists there.
  addTimeSignature = (
    tick: number,
    numerator: number,
    denominator: number,
  ): TimeSignatureItem | null => {
    const track = this.conductorTrack
    const measureStartTick = this.getMeasureStartTick(tick)
    if (track === undefined || this.hasTimeSignatureAt(measureStartTick)) {
      return null
    }
    const event = track.addEvent<TrackEventOf<TimeSignatureEvent>>({
      ...timeSignatureMidiEvent(0, numerator, denominator),
      tick: measureStartTick,
    })
    return event
  }

  updateTimeSignature = (
    id: number,
    numerator: number,
    denominator: number,
  ): void => {
    const track = this.conductorTrack
    const event = track?.getEventById(id)
    if (track === undefined || event === undefined) {
      return
    }
    if (!isTimeSignatureEvent(event)) {
      return
    }
    track.updateEvent(id, { numerator, denominator })
  }

  removeTimeSignatures = (ids: readonly number[]): void => {
    this.conductorTrack.removeEvents(ids)
  }

  // The measure at `tick` if the next time signature cuts it short
  getIncompleteMeasureAt = (tick: number): IncompleteMeasure | undefined =>
    Measure.getIncompleteMeasures(this.song.measures, this.song.timebase).find(
      (m) => Range.contains([m.tick, m.endTick], tick),
    )

  // Adds the missing time to the end of the measure, in every track.
  completeMeasureAt = (tick: number): void => {
    const measure = this.getIncompleteMeasureAt(tick)
    if (measure !== undefined) {
      const { tick: start, endTick, fullDuration } = measure
      this.song.insertTime(endTick, start + fullDuration - endTick)
    }
  }

  // Cuts the measure out of every track, with the notes that start in it.
  deleteIncompleteMeasureAt = (tick: number): void => {
    const measure = this.getIncompleteMeasureAt(tick)
    if (measure !== undefined) {
      this.song.deleteTime([measure.tick, measure.endTick])
    }
  }

  observeTimeSignatures = (listener: () => void): Unsubscribe =>
    this.conductorTrack.onTimeSignatureEventsChanged.subscribe(listener)
}
