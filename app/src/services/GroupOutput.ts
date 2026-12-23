import type { TrackId } from "@signal-app/core"
import type { SendableEvent, SynthOutput } from "@signal-app/player"
import { METRONOME_TRACK_ID } from "../player/EventSource"
import { TrackMute } from "../trackMute/TrackMute"

export interface SynthEntry {
  synth: SynthOutput
  isEnabled: boolean
}

const isNoteOff = (event: SendableEvent) =>
  event.type === "channel" &&
  (event.subtype === "noteOff" ||
    (event.subtype === "noteOn" && event.velocity === 0))

// null for events that are not notes of a track of the song
const noteKey = (
  event: SendableEvent,
  trackId: TrackId | undefined,
): string | null =>
  trackId !== undefined &&
  trackId !== METRONOME_TRACK_ID &&
  event.type === "channel" &&
  (event.subtype === "noteOn" || event.subtype === "noteOff")
    ? `${trackId}:${event.channel}:${event.noteNumber}`
    : null

// Routing of MIDI events to multiple SynthOutputs and muting of tracks
export class GroupOutput implements SynthOutput {
  outputs: SynthEntry[] = []
  trackMute = TrackMute.empty

  // How many notes of each track and pitch were sent and not ended yet
  private readonly soundingNotes = new Map<string, number>()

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
    // A track can be silenced while its notes sound, so the notes that were
    // sent before still need to end.
    const outputs = this.endsSoundingNote(event, trackId)
      ? this.enabledOutputs
      : this.getOutputs(trackId)
    if (outputs.length > 0) {
      this.countSoundingNotes(event, trackId)
    }
    outputs.forEach((synth) =>
      synth.sendEvent(event, delayTime, timestampNow, trackId),
    )
  }

  private endsSoundingNote(event: SendableEvent, trackId: TrackId | undefined) {
    const key = noteKey(event, trackId)
    return isNoteOff(event) && key !== null && this.soundingNotes.has(key)
  }

  private countSoundingNotes(
    event: SendableEvent,
    trackId: TrackId | undefined,
  ) {
    const key = noteKey(event, trackId)
    if (key === null) {
      return
    }
    const count = this.soundingNotes.get(key) ?? 0
    if (!isNoteOff(event)) {
      this.soundingNotes.set(key, count + 1)
    } else if (count > 1) {
      this.soundingNotes.set(key, count - 1)
    } else {
      this.soundingNotes.delete(key)
    }
  }

  private emitIsMetronomeEnabledChanged() {
    this.isMetronomeEnabledListeners.forEach((callback) => callback())
  }
}
