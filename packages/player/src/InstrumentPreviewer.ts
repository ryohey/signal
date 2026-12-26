import {
  BasicSoundBank,
  type GlobalSystemParameter,
  SoundBankLoader,
} from "spessasynth_core"
import { WorkletSynthesizer } from "spessasynth_lib"
import { createPreviewPhrase } from "./previewPhrase.js"
import { setPresetAddress } from "./setPresetAddress.js"
import { setupWorklet } from "./setupWorklet.js"
import { applySystemParameters } from "./systemParameters.js"

const VELOCITY = 100
const DRUM_CHANNEL = 9
// Let the sound fade before the end is reported
const RELEASE_TIME = 0.5
const FADE_TIME = 0.03

const getNoteNumbers = async (data: ArrayBuffer) => {
  await BasicSoundBank.ready
  const [preset] = SoundBankLoader.fromArrayBuffer(data.slice(0)).presets
  return Array.from({ length: 128 }, (_, i) => i).filter(
    (i) => (preset?.getVoiceParameters(i, VELOCITY) ?? []).length > 0,
  )
}

const wait = (seconds: number, signal?: AbortSignal) =>
  new Promise<void>((resolve) => {
    const timeout = setTimeout(resolve, seconds * 1000)
    signal?.addEventListener("abort", () => {
      clearTimeout(timeout)
      resolve()
    })
  })

/**
 * Plays a few notes with the SoundFont file of a single instrument. It has its
 * own synth, so nothing of the song changes.
 */
export class InstrumentPreviewer {
  private controller: AbortController | null = null

  constructor(
    private readonly context: AudioContext,
    private readonly getSystemParameters: () => Partial<GlobalSystemParameter>,
  ) {}

  /**
   * Resolves when the notes have ended, or when something else is played or
   * stop() is called.
   */
  async play(
    data: ArrayBuffer,
    isDrum: boolean,
    onStart?: () => void,
  ): Promise<void> {
    this.stop()
    const controller = new AbortController()
    this.controller = controller
    const { signal } = controller

    const phrase = createPreviewPhrase(await getNoteNumbers(data), isDrum)
    await setupWorklet(this.context)
    if (signal.aborted) {
      return
    }
    // A new synth for each time: without it, the notes that were sent ahead
    // never start
    const synth = new WorkletSynthesizer(this.context)
    const output = new GainNode(this.context)
    synth.connect(output)
    output.connect(this.context.destination)
    try {
      applySystemParameters(synth, this.getSystemParameters())
      await synth.soundBankManager.addSoundBank(
        setPresetAddress(data, 0, isDrum),
        "preview",
      )
      await synth.isReady
      if (signal.aborted) {
        return
      }
      await this.context.resume()
      const channel = isDrum ? DRUM_CHANNEL : 0
      const time = synth.currentTime
      synth.programChange(channel, 0, { time })
      for (const { noteNumber, start, end } of phrase) {
        synth.noteOn(channel, noteNumber, VELOCITY, { time: time + start })
        synth.noteOff(channel, noteNumber, { time: time + end })
      }
      onStart?.()
      const duration = Math.max(0, ...phrase.map((n) => n.end))
      await wait(duration + RELEASE_TIME, signal)
      await this.fadeOut(output)
    } finally {
      synth.destroy()
      output.disconnect()
    }
  }

  stop() {
    this.controller?.abort()
    this.controller = null
  }

  // Cutting the sound off would click
  private async fadeOut({ gain }: GainNode) {
    const { currentTime } = this.context
    gain.setValueAtTime(1, currentTime)
    gain.linearRampToValueAtTime(0, currentTime + FADE_TIME)
    await wait(FADE_TIME * 2)
  }
}
