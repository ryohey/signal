import {
  controllerMidiEvent,
  noteOffMidiEvent,
  type TrackId,
} from "@signal-app/core"
import type { SendableEvent, SynthOutput } from "@signal-app/player"
import { MIDIControlEvents } from "midifile-ts"
import { METRONOME_TRACK_ID } from "../player/EventSource"
import { TrackMute } from "../trackMute/TrackMute"

export interface SynthEntry {
  synth: SynthOutput
  isEnabled: boolean
}

type NoteEvent = Extract<
  SendableEvent,
  { type: "channel"; subtype: "noteOn" | "noteOff" }
>

interface SoundingNote {
  trackId: TrackId
  channel: number
  noteNumber: number
  // when the last one starts, which can be later than now
  startTime: number
  count: number
}

const isNoteEvent = (event: SendableEvent): event is NoteEvent =>
  event.type === "channel" &&
  (event.subtype === "noteOn" || event.subtype === "noteOff")

const isNoteOff = (event: NoteEvent) =>
  event.subtype === "noteOff" || event.velocity === 0

// Routing of MIDI events to multiple SynthOutputs and muting of tracks
export class GroupOutput implements SynthOutput {
  outputs: SynthEntry[] = []

  private _trackMute = TrackMute.empty
  // Notes of the tracks of the song that were sent and not ended yet
  private readonly soundingNotes = new Map<string, SoundingNote>()

  private _isMetronomeEnabled = false
  private isMetronomeEnabledListeners = new Set<() => void>()
  readonly onIsMetronomeEnabledChanged = {
    subscribe: (callback: () => void) => {
      this.isMetronomeEnabledListeners.add(callback)
      return () => {
        this.isMetronomeEnabledListeners.delete(callback)
      }
    },
  }

  constructor(private readonly metronomeOutput: SynthOutput) {}

  get isMetronomeEnabled() {
    return this._isMetronomeEnabled
  }

  setIsMetronomeEnabled(enabled: boolean) {
    if (this._isMetronomeEnabled !== enabled) {
      this._isMetronomeEnabled = enabled
      this.emitIsMetronomeEnabledChanged()
    }
  }

  get trackMute() {
    return this._trackMute
  }

  set trackMute(trackMute: TrackMute) {
    this._trackMute = trackMute
    this.endSilencedNotes()
  }

  activate() {
    this.outputs.filter((o) => o.isEnabled).forEach((o) => o.synth.activate())
  }

  private getOutputs(trackId: TrackId | undefined): SynthOutput[] {
    if (trackId === METRONOME_TRACK_ID) {
      return this.isMetronomeEnabled ? [this.metronomeOutput] : []
    } else if (
      trackId !== undefined &&
      !TrackMute.shouldPlayTrack(trackId)(this.trackMute)
    ) {
      return []
    } else {
      return this.enabledOutputs
    }
  }

  private get enabledOutputs(): SynthOutput[] {
    return this.outputs.filter((o) => o.isEnabled).map((o) => o.synth)
  }

  sendEvent(
    event: SendableEvent,
    delayTime: number,
    timestampNow: number,
    trackId?: TrackId,
  ): void {
    const outputs = this.getOutputs(trackId)
    if (
      outputs.length > 0 &&
      trackId !== undefined &&
      trackId !== METRONOME_TRACK_ID &&
      isNoteEvent(event)
    ) {
      this.trackNote(event, trackId, timestampNow + delayTime * 1000)
    }
    outputs.forEach((synth) =>
      synth.sendEvent(event, delayTime, timestampNow, trackId),
    )
  }

  private trackNote(event: NoteEvent, trackId: TrackId, time: number) {
    const { channel, noteNumber } = event
    const key = `${trackId}:${channel}:${noteNumber}`
    const count = this.soundingNotes.get(key)?.count ?? 0
    if (!isNoteOff(event)) {
      this.soundingNotes.set(key, {
        trackId,
        channel,
        noteNumber,
        startTime: time,
        count: count + 1,
      })
    } else if (count > 1) {
      const note = this.soundingNotes.get(key)
      if (note !== undefined) {
        note.count--
      }
    } else {
      this.soundingNotes.delete(key)
    }
  }

  // The note offs of a silenced track are not sent anymore, so its notes have to
  // end here. Events are sent ahead of time: some notes may not have started yet,
  // and turning off all sounds now would not stop them.
  private endSilencedNotes() {
    const now = performance.now()
    for (const [key, note] of this.soundingNotes) {
      if (TrackMute.shouldPlayTrack(note.trackId)(this._trackMute)) {
        continue
      }
      this.soundingNotes.delete(key)
      const { trackId, channel, noteNumber, startTime, count } = note
      const isUpcoming = startTime > now
      const events: SendableEvent[] = [
        ...Array.from({ length: count }, () =>
          noteOffMidiEvent(0, channel, noteNumber),
        ),
        // a held pedal would keep the note sounding
        ...(isUpcoming
          ? [controllerMidiEvent(0, channel, MIDIControlEvents.SUSTAIN, 0)]
          : []),
      ]
      const delayTime = Math.max(0, startTime - now) / 1000
      for (const event of events) {
        this.enabledOutputs.forEach((synth) =>
          synth.sendEvent(event, delayTime, now, trackId),
        )
      }
    }
  }

  private emitIsMetronomeEnabledChanged() {
    this.isMetronomeEnabledListeners.forEach((callback) => callback())
  }
}
