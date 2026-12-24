import {
  appendSegment,
  type PlaybackTimeline,
  timelineAt,
} from "./PlaybackTimeline.js"
import { tickToMillisec } from "./tick.js"

export type SchedulableEvent = {
  tick: number
}

export interface EventSchedulerLoop {
  begin: number
  end: number
}

interface Jump {
  from: number
  to: number
}

export interface EventSchedulerSource<E extends SchedulableEvent> {
  timebase: number
  endOfSong: number
  getEvents(startTick: number, endTick: number): readonly E[]

  /*
   to restore synthesizer state (e.g. pitch bend)
   collect all previous state events
   and send them to the synthesizer
  */
  getCurrentStateEvents(tick: number): readonly Omit<E, "tick">[]
}

export interface SchedulerResult<E extends SchedulableEvent> {
  events: readonly WithTimestamp<E>[]
  shouldStop: boolean
}

type WithTimestamp<E> = {
  event: E
  timestamp: number
}

/**
 * Class for reading chronological events.
 * Perform lookahead to schedule accurately.
 * https://www.html5rocks.com/ja/tutorials/audio/scheduling/
 */
export class EventScheduler<E extends SchedulableEvent> {
  lookAheadTime = 100

  // Number of ticks per 1/4 beat
  timebase = 480

  loop: EventSchedulerLoop | null = null

  private _currentTick = 0
  private _scheduledTick = 0
  private _prevTime: number | undefined = undefined
  private _isStopScheduled = false
  private _scheduledSeekTick: number | null = null
  private _enqueuedEvents: readonly Omit<E, "tick">[] = []

  // A record of what has been scheduled, for showing the position.
  // The scheduler only writes it and never reads it to decide anything.
  private _timeline: PlaybackTimeline

  constructor(
    private readonly eventSource: EventSchedulerSource<E>,
    private readonly createLoopEndEvents: () => readonly Omit<E, "tick">[],
    private readonly createStopEvents: () => readonly Omit<
      E,
      "tick"
    >[] = () => [],
    tick = 0,
    lookAheadTime = 100,
  ) {
    this._currentTick = tick
    this._scheduledTick = tick
    this._timeline = timelineAt(tick)
    this.timebase = this.eventSource.timebase
    this.lookAheadTime = lookAheadTime
  }

  get scheduledTick() {
    return this._scheduledTick
  }

  get timeline() {
    return this._timeline
  }

  millisecToTick(ms: number, bpm: number) {
    return (((ms / 1000) * bpm) / 60) * this.timebase
  }

  scheduleSeek(tick: number) {
    this._scheduledSeekTick = tick
    // show the destination until it is heard
    this._timeline = timelineAt(tick)
  }

  scheduleStop() {
    this._isStopScheduled = true
  }

  // enqueue events to be prepended to the next readNextEvents() result.
  enqueueEvents(events: readonly Omit<E, "tick">[]) {
    this._enqueuedEvents = this._enqueuedEvents.concat(events)
  }

  readNextEvents(bpm: number, timestamp: number): SchedulerResult<E> {
    const withTimestamp =
      (currentTick: number) =>
      (e: E): WithTimestamp<E> => {
        const waitTick = e.tick - currentTick
        const delayedTime =
          timestamp + Math.max(0, tickToMillisec(waitTick, bpm, this.timebase))
        return { event: e, timestamp: delayedTime }
      }

    const getEventsInRange = (
      startTick: number,
      endTick: number,
      currentTick: number,
    ) =>
      this.eventSource
        .getEvents(startTick, endTick)
        .map(withTimestamp(currentTick))

    // currentTick is the tick at timestamp, as in withTimestamp
    const recordSegment = (
      startTick: number,
      endTick: number,
      currentTick: number,
    ) => {
      if (endTick <= startTick) {
        return
      }
      const timeOf = (tick: number) =>
        timestamp + tickToMillisec(tick - currentTick, bpm, this.timebase)
      this._timeline = appendSegment(
        this._timeline,
        {
          startTime: timeOf(startTick),
          endTime: timeOf(endTick),
          startTick,
          endTick,
        },
        timestamp - this.lookAheadTime,
      )
    }

    if (this._prevTime === undefined) {
      this._prevTime = timestamp
    }
    const delta = timestamp - this._prevTime
    const deltaTick = Math.max(0, this.millisecToTick(delta, bpm))
    const nowTick = this._currentTick + deltaTick
    const lookAheadTick = this.millisecToTick(this.lookAheadTime, bpm)

    // Process from the last scheduled point to the lookahead time
    const startTick = this._scheduledTick
    const endTick = nowTick + lookAheadTick

    this._prevTime = timestamp

    if (this._isStopScheduled) {
      this._isStopScheduled = false
      this._currentTick = nowTick
      this._scheduledTick = endTick

      const events = this.createStopEvents().map((e) =>
        withTimestamp(nowTick)({ ...e, tick: endTick } as E),
      )
      return {
        events,
        shouldStop: true,
      }
    }

    // If a seek has been scheduled, jump to that tick instead of continuing
    // from the current position. If a loop is set, jump to the loop start.
    let jump: Jump | null = null
    let isSeek = false

    if (this._scheduledSeekTick !== null) {
      jump = {
        from: endTick,
        to: this._scheduledSeekTick,
      }
      isSeek = true
      this._scheduledSeekTick = null
    }
    if (
      this.loop !== null &&
      startTick < this.loop.end &&
      endTick >= this.loop.end
    ) {
      jump = {
        from: this.loop.end,
        to: this.loop.begin,
      }
      isSeek = false
    }

    const prependedEvents: WithTimestamp<E>[] = []

    if (this._enqueuedEvents.length > 0) {
      prependedEvents.push(
        ...this._enqueuedEvents.map((e) =>
          withTimestamp(nowTick)({ ...e, tick: nowTick } as E),
        ),
      )
      this._enqueuedEvents = []
    }

    if (jump) {
      const offset = endTick - jump.from
      const endTick2 = jump.to + offset
      const currentTick = jump.to - (jump.from - nowTick)
      this._currentTick = currentTick
      this._scheduledTick = endTick2

      // After a seek, the rest of the old position is still heard but not shown
      if (!isSeek) {
        recordSegment(startTick, jump.from, nowTick)
      }
      recordSegment(jump.to, endTick2, currentTick)

      const events = [
        ...prependedEvents,
        ...getEventsInRange(startTick, jump.from, nowTick),
        ...this.createLoopEndEvents().map((e) =>
          withTimestamp(currentTick)({ ...e, tick: jump.to } as E),
        ),
        ...this.eventSource
          .getCurrentStateEvents(jump.to)
          .map((e) => withTimestamp(currentTick)({ ...e, tick: jump.to } as E)),
        ...getEventsInRange(jump.to, endTick2, currentTick),
      ]
      return {
        events,
        shouldStop: false,
      }
    } else {
      this._currentTick = nowTick
      this._scheduledTick = endTick
      recordSegment(startTick, endTick, nowTick)

      return {
        events: [
          ...prependedEvents,
          ...getEventsInRange(startTick, endTick, nowTick),
        ],
        shouldStop: this._scheduledTick >= this.eventSource.endOfSong,
      }
    }
  }
}
