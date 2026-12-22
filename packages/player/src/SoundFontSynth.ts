import { ObservableValue } from "@signal-app/observable"
import type { GlobalSystemParameter, MIDIController } from "spessasynth_core"
import { WorkletSynthesizer } from "spessasynth_lib"
import type { SoundFont } from "./SoundFont.js"
import type { SendableEvent, SynthOutput } from "./SynthOutput.js"
import { applySystemParameters } from "./systemParameters.js"

export class SoundFontSynth implements SynthOutput {
  private synth: WorkletSynthesizer | null = null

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

  private setupPromise: Promise<void> | null = null
  private syxBuffer: number[] = []
  // Kept here because the synth is only created with the first SoundFont
  private _systemParameters: Partial<GlobalSystemParameter> = {}

  constructor(private readonly context: AudioContext) {}

  setup(): Promise<void> {
    // Share the pending promise so concurrent callers wait for addModule
    this.setupPromise ??= this.context.audioWorklet.addModule(
      new URL(
        "spessasynth_lib/dist/spessasynth_processor.min.js",
        import.meta.url,
      ),
    )
    return this.setupPromise
  }

  async loadSoundFont(soundFont: SoundFont) {
    // Init synth if needed
    if (this.synth === null) {
      this.synth = new WorkletSynthesizer(this.context)
      this.synth.connect(this.context.destination)
      applySystemParameters(this.synth, this._systemParameters)
    }

    await this.synth.soundBankManager.addSoundBank(
      soundFont.data.slice(0),
      "main",
    )
    this._loadedSoundFont.set(soundFont)
    await this.synth.isReady
  }

  public get systemParameters() {
    return this._systemParameters
  }

  public get sampleRate() {
    return this.context.sampleRate
  }

  public setSystemParameters(parameters: Partial<GlobalSystemParameter>) {
    this._systemParameters = { ...this._systemParameters, ...parameters }
    if (this.synth !== null) {
      applySystemParameters(this.synth, parameters)
    }
  }

  private handleSysExEvent(
    e: SendableEvent & { type: "sysEx" | "dividedSysEx" },
    eventTime: number,
  ) {
    if (this.synth === null) {
      return
    }

    if (e.type === "sysEx") {
      this.syxBuffer = []
    }
    this.syxBuffer.push(...e.data)
    const buf = this.syxBuffer
    if (buf.length > 0 && buf[buf.length - 1] === 0xf7) {
      this.synth.systemExclusive(buf, 0, { time: eventTime })
      this.syxBuffer = []
    }
  }

  private postSynthMessage(e: SendableEvent, eventTime: number) {
    if (this.synth === null) {
      return
    }

    // Handle sysex separately
    if (e.type === "sysEx" || e.type === "dividedSysEx") {
      this.handleSysExEvent(e, eventTime)
      return
    }

    if (e.type !== "channel") {
      return
    }

    const ch = e.channel
    const opts = { time: eventTime }
    switch (e.subtype) {
      case "noteOn":
        this.synth.noteOn(ch, e.noteNumber, e.velocity, opts)
        break

      case "noteOff":
        this.synth.noteOff(ch, e.noteNumber, opts)
        break

      case "channelAftertouch":
        this.synth.channelPressure(ch, e.amount, opts)
        break

      case "controller":
        this.synth.controllerChange(
          ch,
          e.controllerType as MIDIController,
          e.value,
          opts,
        )
        break

      case "noteAftertouch":
        this.synth.polyPressure(ch, e.noteNumber, e.amount, opts)
        break

      case "pitchBend":
        this.synth.pitchWheel(ch, e.value, opts)
        break

      case "programChange":
        this.synth.programChange(ch, e.value, opts)
        break
    }
  }

  sendEvent(
    event: SendableEvent,
    delayTime: number = 0,
    _timestampNow: number = performance.now(),
    _trackId?: number,
  ) {
    if (!this.synth) {
      return
    }
    const eventTime = this.synth.currentTime + delayTime
    this.postSynthMessage(event, eventTime)
  }

  activate() {
    this.context.resume()
  }
}
