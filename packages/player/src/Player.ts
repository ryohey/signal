import {
  Emitter,
  type Observable,
  ObservableValue,
} from "@signal-app/observable"
import { range, throttle } from "lodash-es"
import { type AnyEvent, MIDIControlEvents } from "midifile-ts"
import { EventScheduler, type EventSchedulerSource } from "./EventScheduler.js"
import { controllerMidiEvent, gsResetMidiEvent } from "./MidiEventFactory.js"
import { type PlaybackTimeline, timelineAt } from "./PlaybackTimeline.js"
import type { PlayerEvent } from "./PlayerEvent.js"
import type { SendableEvent, SynthOutput } from "./SynthOutput.js"
import type { DistributiveOmit } from "./types.js"

export interface LoopSetting {
  begin: number
  end: number
  enabled: boolean
}

const TIMER_INTERVAL = 50
const LOOK_AHEAD_TIME = 50
// How far ahead events have been sent when playback stops
const LOOK_AHEAD_SECONDS = (TIMER_INTERVAL + LOOK_AHEAD_TIME) / 1000
export const DEFAULT_TEMPO = 120

export type IEventSource = EventSchedulerSource<PlayerEvent>

export interface SeekEvent {
  // Position after the seek, clamped to the song
  tick: number
}

// Calls back repeatedly until the returned function is called. The interval is
// in milliseconds.
export type StartTimer = (callback: () => void, interval: number) => () => void

const startIntervalTimer: StartTimer = (callback, interval) => {
  const id = setInterval(callback, interval)
  return () => clearInterval(id)
}

const isPedalEvent = (e: DistributiveOmit<PlayerEvent, "tick">) =>
  e.type === "channel" &&
  e.subtype === "controller" &&
  e.controllerType === MIDIControlEvents.SUSTAIN

export class Player {
  private scheduler: EventScheduler<PlayerEvent> | null = null
  private stopTimer: (() => void) | null = null

  private readonly _currentTempo = new ObservableValue(DEFAULT_TEMPO)
  private readonly _currentTick = new ObservableValue(0)
  private readonly _isPlaying = new ObservableValue(false)
  private readonly _loop = new ObservableValue<LoopSetting | null>(null)
  private readonly _onSeek = new Emitter<SeekEvent>()

  disableSeek: boolean = false

  readonly onPositionChanged: Observable
  readonly onIsPlayingChanged: Observable
  readonly onLoopChanged: Observable
  // Notifies when the position is set explicitly, not when it advances during playback
  readonly onSeek: Observable<SeekEvent>

  constructor(
    private readonly output: SynthOutput,
    private readonly eventSource: IEventSource,
    private readonly startTimer: StartTimer = startIntervalTimer,
  ) {
    this.onPositionChanged = this._currentTick.onChanged
    this.onIsPlayingChanged = this._isPlaying.onChanged
    this.onLoopChanged = this._loop.onChanged
    this.onSeek = this._onSeek
  }

  play = () => {
    if (this.isPlaying) {
      console.warn("called play() while playing. aborted.")
      return
    }

    this.scheduler = new EventScheduler<PlayerEvent>(
      this.eventSource,
      () => this.allNotesOffEvents(),
      () => this.allSoundsOffEvents(),
      this._currentTick.value,
      TIMER_INTERVAL + LOOK_AHEAD_TIME,
    )
    this._isPlaying.set(true)
    this.output.activate()
    // The song may have changed since the position was set. The scheduler sends
    // the events at the position itself.
    this.sendCurrentStateEvents(this._currentTick.value - 1)
    this.stopTimer = this.startTimer(() => this._onTimer(), TIMER_INTERVAL)
    this.output.activate()
  }

  set position(tick: number) {
    if (!Number.isInteger(tick)) {
      console.warn("Player.tick should be an integer", tick)
    }
    if (this.disableSeek) {
      return
    }
    tick = this.clampTick(tick)
    this._currentTick.set(tick)
    if (this.scheduler !== null) {
      // the scheduler also restores the state at the tick
      this.scheduler.scheduleSeek(tick)
    } else {
      this.sendCurrentStateEvents(tick, { withPedal: false })
    }
    this._onSeek.emit({ tick })
  }

  // Restores the instrument, volume, tempo, etc. at the tick.
  // Sent without a track, because a muted track can be unmuted later.
  // While stopped the hold pedal is left out: notes that are previewed would
  // never end.
  private sendCurrentStateEvents(tick: number, { withPedal = true } = {}) {
    const events = this.eventSource.getCurrentStateEvents(
      tick,
    ) as readonly DistributiveOmit<PlayerEvent, "tick">[]
    events
      .filter((e) => withPedal || !isPedalEvent(e))
      .forEach((e) => this.applyOrSendEvent(e))
  }

  get position() {
    return this._currentTick.value
  }

  // What is heard when. Pass it to getTickAtTime with performance.now() to get
  // the audible tick, while position is the end of what has been scheduled.
  get timeline(): PlaybackTimeline {
    return this.scheduler?.timeline ?? timelineAt(this.position)
  }

  get isPlaying() {
    return this._isPlaying.value
  }

  get loop(): LoopSetting | null {
    return this._loop.value
  }

  set loop(value: LoopSetting | null) {
    this._loop.set(value)
  }

  get numberOfChannels() {
    return 16
  }

  allSoundsOffChannel = (ch: number) => {
    this.scheduler?.enqueueEvents([
      {
        ...controllerMidiEvent(0, ch, MIDIControlEvents.ALL_SOUNDS_OFF, 0),
        trackId: null,
      },
    ])
  }

  allSoundsOff = () => {
    for (const ch of range(0, this.numberOfChannels)) {
      this.allSoundsOffChannel(ch)
    }
  }

  allSoundsOffExclude = (channel: number) => {
    for (const ch of range(0, this.numberOfChannels)) {
      if (ch !== channel) {
        this.allSoundsOffChannel(ch)
      }
    }
  }

  private allNotesOffEvents(): DistributiveOmit<PlayerEvent, "tick">[] {
    return range(0, this.numberOfChannels).map((ch) => ({
      ...controllerMidiEvent(0, ch, MIDIControlEvents.ALL_NOTES_OFF, 0),
      trackId: null, // do not mute
    }))
  }

  private allSoundsOffEvents(): DistributiveOmit<PlayerEvent, "tick">[] {
    return range(0, this.numberOfChannels).map((ch) => ({
      ...controllerMidiEvent(0, ch, MIDIControlEvents.ALL_SOUNDS_OFF, 0),
      trackId: null, // do not mute
    }))
  }

  // play() presses the pedals again that are held at the position
  private releasePedals(delayTime: number, timestampNow: number) {
    for (const ch of range(0, this.numberOfChannels)) {
      this.sendEvent(
        controllerMidiEvent(0, ch, MIDIControlEvents.SUSTAIN, 0),
        delayTime,
        timestampNow,
      )
    }
  }

  private resetControllers() {
    // RP-15 controller reset (it does not do a full reset)
    for (const ch of range(0, this.numberOfChannels)) {
      this.sendEvent(
        controllerMidiEvent(0, ch, MIDIControlEvents.RESET_CONTROLLERS, 0x7f),
      )
    }
    // Full GS reset
    this.sendEvent(
      gsResetMidiEvent(0, [
        0x41, // Roland
        0x10, // Device ID (defaults to 16 on Roland)
        0x42, // GS
        0x12, // Command ID (DT1)
        0x40, // System parameter - Address
        0x00, // Global parameter -  Address
        0x7f, // GS Change - Address
        0x00, // Turn on - Data
        0x41, // Checksum
        0xf7, // End of exclusive
      ]),
    )
  }

  stop = () => {
    this.scheduler?.scheduleStop()
    // prevent a pending throttled sync from overwriting a position set right after stop()
    this.syncPosition.cancel()
  }

  // Stops and stays at the tick, which is not notified as a seek
  stopAt = (tick: number) => {
    this.stop()
    tick = this.clampTick(tick)
    // the stop comes first, so this only updates the timeline
    this.scheduler?.scheduleSeek(tick)
    this._currentTick.set(tick)
  }

  private clampTick(tick: number) {
    return Math.min(Math.max(Math.floor(tick), 0), this.eventSource.endOfSong)
  }

  private finalizeStop() {
    this.scheduler = null
    this._isPlaying.set(false)

    this.stopTimer?.()
    this.stopTimer = null
  }

  reset = () => {
    this.resetControllers()
    this.stop()
    this._currentTick.set(0)
  }

  get currentTempo() {
    return this._currentTempo.value
  }

  set currentTempo(value: number) {
    this._currentTempo.set(value)
  }

  // delayTime: seconds, timestampNow: milliseconds
  sendEvent = (
    event: SendableEvent,
    delayTime: number = 0,
    timestampNow: number = performance.now(),
    trackId?: number,
  ) => {
    this.output.sendEvent(event, delayTime, timestampNow, trackId)
  }

  private syncPosition = throttle(() => {
    if (this.scheduler !== null) {
      this._currentTick.set(this.scheduler.scheduledTick)
    }
  }, 50)

  private applyOrSendEvent(
    e: DistributiveOmit<PlayerEvent, "tick">,
    delayTime?: number,
    timestampNow?: number,
    trackId?: number,
  ) {
    if (
      e.type === "channel" ||
      e.type === "sysEx" ||
      e.type === "dividedSysEx"
    ) {
      this.sendEvent(e, delayTime, timestampNow, trackId)
    } else {
      this.applyPlayerEvent(e)
    }
  }

  private applyPlayerEvent(
    e: DistributiveOmit<AnyEvent, "deltaTime" | "channel">,
  ) {
    if (e.type !== "channel" && "subtype" in e) {
      switch (e.subtype) {
        case "setTempo":
          this._currentTempo.set(60000000 / e.microsecondsPerBeat)
          break
        default:
          break
      }
    }
  }

  private _onTimer() {
    if (this.scheduler === null) {
      return
    }

    const timestamp = performance.now()

    this.scheduler.loop = this.loop?.enabled ? this.loop : null
    const { events, shouldStop } = this.scheduler.readNextEvents(
      this._currentTempo.value,
      timestamp,
    )

    events.forEach(({ event: e, timestamp: time }) => {
      const delayTime = (time - timestamp) / 1000
      this.applyOrSendEvent(e, delayTime, timestamp, e.trackId ?? undefined)
    })

    if (shouldStop) {
      this.releasePedals(LOOK_AHEAD_SECONDS, timestamp)
      this.finalizeStop()
    }

    this.syncPosition()
  }

  // convenience methods

  playOrPause = () => {
    if (this.isPlaying) {
      this.stop()
    } else {
      this.play()
    }
  }

  setLoopBegin = (tick: number) => {
    this.loop = {
      end: Math.max(tick, this.loop?.end ?? tick),
      enabled: this.loop?.enabled ?? false,
      begin: tick,
    }
  }

  setLoopEnd = (tick: number) => {
    this.loop = {
      begin: Math.min(tick, this.loop?.begin ?? tick),
      enabled: this.loop?.enabled ?? false,
      end: tick,
    }
  }

  toggleEnableLoop = () => {
    if (this.loop === null) {
      return
    }
    this.loop = { ...this.loop, enabled: !this.loop.enabled }
  }
}
