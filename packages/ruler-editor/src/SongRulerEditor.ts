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
import type { TimeSignatureItem, TimeUnit } from "./entities"

export interface RulerSong {
  measures: readonly Measure[]
  timebase: number
  insertTime(tick: number, duration: number): void
  deleteTime(range: Range): void
  deleteTimeWithAllEvents(range: Range): void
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

  // The one at the start decides how the song begins, so it stays there.
  isMovableTimeSignature = ({ tick }: { tick: number }): boolean => tick > 0

  // Moves a time signature to the free start of a measure closest to `tick`.
  // Notes and other time signatures stay where they are. `originTick` is where
  // it was when the move began. It can always go back there, even when that is
  // in the middle of a measure.
  moveTimeSignature = (id: number, tick: number, originTick: number): void => {
    const others: TimeSignatureItem[] = []
    let target: TimeSignatureItem | undefined
    for (const e of this.getTimeSignatures()) {
      if (e.id === id) {
        target = e
      } else {
        others.push(e)
      }
    }
    if (target === undefined || !this.isMovableTimeSignature(target)) {
      return
    }
    const { timebase } = this.song
    // The measures as they are without the one that moves
    const measures = Measure.fromTimeSignatures(others, timebase)
    const position = Math.max(0, tick)
    const freeStarts = [
      Measure.getMeasureStart(measures, position, timebase).tick,
      Measure.getNextMeasureTick(measures, position, timebase),
    ].filter((t) => others.every((e) => e.tick !== t))
    const destination = [originTick, ...freeStarts].reduce((a, b) =>
      Math.abs(b - position) < Math.abs(a - position) ? b : a,
    )
    this.conductorTrack.updateEvent(id, { tick: destination })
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

  // Adds empty time at `tick`, in every track. The length of a measure or beat
  // is the one in effect right before `tick`, because a time signature that
  // starts there moves later. The one at the start of the song does not move.
  insertTime = (tick: number, amount: number, unit: TimeUnit): void => {
    const { measures, timebase } = this.song
    const { duration, ticksPerBeat } = Measure.getMeasureStart(
      measures,
      Math.max(0, tick - 1),
      timebase,
    )
    const unitLength = unit === "measure" ? duration : ticksPerBeat
    this.song.insertTime(tick, Math.round(amount * unitLength))
  }

  // Adds as much empty time as the range is long, at its start.
  insertTimeRange = ([start, end]: Range): void => {
    this.song.insertTime(start, end - start)
  }

  // Cuts the range out of every track, with every event in it. At the start
  // of the song, settings such as the tempo stay in effect. Notes that start
  // before the range keep their length.
  deleteTime = (range: Range): void => {
    this.song.deleteTimeWithAllEvents(range)
  }

  observeTimeSignatures = (listener: () => void): Unsubscribe =>
    this.conductorTrack.onTimeSignatureEventsChanged.subscribe(listener)
}
