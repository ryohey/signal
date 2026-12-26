import { ObservableValue } from "@signal-app/observable"
import type { GlobalSystemParameter, MIDIController } from "spessasynth_core"
import { WorkletSynthesizer } from "spessasynth_lib"
import {
  InstrumentBank,
  type InstrumentKey,
  type LoadedInstrument,
} from "./InstrumentBank.js"
import {
  InstrumentRouter,
  type MIDISendableEvent,
  type RouteTarget,
} from "./InstrumentRouter.js"
import type { SoundFont } from "./SoundFont.js"
import type { SendableEvent, SynthOutput } from "./SynthOutput.js"
import { setupWorklet } from "./setupWorklet.js"
import { applySystemParameters } from "./systemParameters.js"

export class SoundFontSynth implements SynthOutput {
  private synth: WorkletSynthesizer | null = null

  // Plays the single instruments. Only created when a song has one.
  private instrumentSynth: WorkletSynthesizer | null = null
  private readonly instrumentBank = new InstrumentBank()
  private readonly router = new InstrumentRouter(
    (sha256, isDrum) => this.instrumentBank.find({ sha256, isDrum })?.program,
  )
  // Changes to the instruments wait for each other
  private instrumentChange: Promise<unknown> = Promise.resolve()

  private readonly _loadedSoundFont = new ObservableValue<SoundFont | null>(
    null,
  )
  public readonly onLoadedSoundFontChanged = this._loadedSoundFont.onChanged

  get loadedSoundFont(): SoundFont | null {
    return this._loadedSoundFont.value
  }

  get isLoaded(): boolean {
    return this._loadedSoundFont.value !== null
  }

  private readonly syxBuffers: Record<RouteTarget, number[]> = {
    soundFont: [],
    instruments: [],
  }
  // Kept here because the synth is only created with the first SoundFont
  private _systemParameters: Partial<GlobalSystemParameter> = {}

  constructor(private readonly context: AudioContext) {}

  setup(): Promise<void> {
    return setupWorklet(this.context)
  }

  async loadSoundFont(soundFont: SoundFont) {
    // Init synth if needed
    this.synth ??= this.createSynth()

    await this.synth.soundBankManager.addSoundBank(
      soundFont.data.slice(0),
      "main",
    )
    this._loadedSoundFont.set(soundFont)
    await this.synth.isReady
  }

  private createSynth() {
    const synth = new WorkletSynthesizer(this.context)
    synth.connect(this.context.destination)
    applySystemParameters(synth, this._systemParameters)
    return synth
  }

  /** The single instruments that can be played, besides the SoundFont */
  get instruments(): readonly LoadedInstrument[] {
    return this.instrumentBank.instruments
  }

  hasInstrument(key: InstrumentKey): boolean {
    return this.instrumentBank.find(key) !== undefined
  }

  /**
   * Loads the SoundFont file of a single instrument, which sf1Instrument events
   * can choose from then on. The channels that play single instruments lose
   * their state, so send it again afterwards.
   */
  loadInstrument(key: InstrumentKey, data: ArrayBuffer): Promise<void> {
    return this.changeInstruments(async () => {
      if (this.hasInstrument(key)) {
        return
      }
      const instrument = this.instrumentBank.add(key, data)
      try {
        this.instrumentSynth ??= this.createSynth()
        await this.instrumentSynth.soundBankManager.addSoundBank(
          instrument.data.slice(0),
          instrument.id,
        )
      } catch (e) {
        this.instrumentBank.remove(instrument)
        throw e
      }
    })
  }

  /** Frees the memory of the instruments that are not needed anymore. */
  removeInstrumentsExcept(keys: readonly InstrumentKey[]): Promise<void> {
    return this.changeInstruments(async () => {
      const needed = new Set(
        keys.flatMap((key) => this.instrumentBank.find(key) ?? []),
      )
      for (const instrument of this.instruments) {
        // The synth can't be without any
        if (!needed.has(instrument) && this.instruments.length > 1) {
          await this.instrumentSynth?.soundBankManager.deleteSoundBank(
            instrument.id,
          )
          this.instrumentBank.remove(instrument)
        }
      }
    })
  }

  private changeInstruments(change: () => Promise<void>): Promise<void> {
    const result = this.instrumentChange.then(change)
    this.instrumentChange = result.catch(() => {})
    return result
  }

  public get systemParameters() {
    return this._systemParameters
  }

  public get sampleRate() {
    return this.context.sampleRate
  }

  public setSystemParameters(parameters: Partial<GlobalSystemParameter>) {
    this._systemParameters = { ...this._systemParameters, ...parameters }
    for (const synth of [this.synth, this.instrumentSynth]) {
      if (synth !== null) {
        applySystemParameters(synth, parameters)
      }
    }
  }

  private handleSysExEvent(
    synth: WorkletSynthesizer,
    target: RouteTarget,
    e: SendableEvent & { type: "sysEx" | "dividedSysEx" },
    eventTime: number,
  ) {
    if (e.type === "sysEx") {
      this.syxBuffers[target] = []
    }
    this.syxBuffers[target].push(...e.data)
    const buf = this.syxBuffers[target]
    if (buf.length > 0 && buf[buf.length - 1] === 0xf7) {
      synth.systemExclusive(buf, 0, { time: eventTime })
      this.syxBuffers[target] = []
    }
  }

  private postSynthMessage(
    synth: WorkletSynthesizer,
    target: RouteTarget,
    e: MIDISendableEvent,
    eventTime: number,
  ) {
    // Handle sysex separately
    if (e.type === "sysEx" || e.type === "dividedSysEx") {
      this.handleSysExEvent(synth, target, e, eventTime)
      return
    }

    if (e.type !== "channel") {
      return
    }

    const ch = e.channel
    const opts = { time: eventTime }
    switch (e.subtype) {
      case "noteOn":
        synth.noteOn(ch, e.noteNumber, e.velocity, opts)
        break

      case "noteOff":
        synth.noteOff(ch, e.noteNumber, opts)
        break

      case "channelAftertouch":
        synth.channelPressure(ch, e.amount, opts)
        break

      case "controller":
        synth.controllerChange(
          ch,
          e.controllerType as MIDIController,
          e.value,
          opts,
        )
        break

      case "noteAftertouch":
        synth.polyPressure(ch, e.noteNumber, e.amount, opts)
        break

      case "pitchBend":
        synth.pitchWheel(ch, e.value, opts)
        break

      case "programChange":
        synth.programChange(ch, e.value, opts)
        break
    }
  }

  sendEvent(
    event: SendableEvent,
    delayTime: number = 0,
    _timestampNow: number = performance.now(),
    _trackId?: number,
  ) {
    for (const [target, routedEvent] of this.router.route(event)) {
      const synth = target === "soundFont" ? this.synth : this.instrumentSynth
      if (synth !== null) {
        const eventTime = synth.currentTime + delayTime
        this.postSynthMessage(synth, target, routedEvent, eventTime)
      }
    }
  }

  activate() {
    this.context.resume()
  }
}
