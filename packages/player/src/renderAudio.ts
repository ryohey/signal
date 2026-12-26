import { BasicMIDI, type GlobalSystemParameter } from "spessasynth_core"
import { WorkletSynthesizer } from "spessasynth_lib"
import type { LoadedInstrument } from "./InstrumentBank.js"
import { InstrumentRouter } from "./InstrumentRouter.js"
import type { PlayerEvent } from "./PlayerEvent.js"
import { playerEventsToMIDI } from "./playerEventsToMidi.js"
import { setupWorklet } from "./setupWorklet.js"
import { applySystemParameters } from "./systemParameters.js"

// The same split into two synths as in SoundFontSynth
const createParts = (
  soundFontData: ArrayBuffer,
  instruments: readonly LoadedInstrument[],
  events: readonly PlayerEvent[],
  timebase: number,
) => {
  const router = new InstrumentRouter(
    (sha256, isDrum) =>
      instruments.find((i) => i.sha256 === sha256 && i.isDrum === isDrum)
        ?.program,
  )
  const soundFontEvents: PlayerEvent[] = []
  const instrumentEvents: PlayerEvent[] = []
  let hasInstrument = false
  // No toSorted??
  for (const event of [...events].sort((a, b) => a.tick - b.tick)) {
    if (event.type === "meta") {
      soundFontEvents.push(event)
      instrumentEvents.push(event)
      continue
    }
    const { tick, trackId } = event
    for (const [target, routedEvent] of router.route(event)) {
      const events = target === "soundFont" ? soundFontEvents : instrumentEvents
      events.push({ ...routedEvent, tick, trackId })
    }
    hasInstrument ||= event.type === "sf1Instrument"
  }
  const parts = [{ soundBanks: [soundFontData], events: soundFontEvents }]
  if (hasInstrument && instruments.length > 0) {
    parts.push({
      soundBanks: instruments.map((i) => i.data),
      events: instrumentEvents,
    })
  }
  return parts.map(({ soundBanks, events }) => ({
    soundBanks,
    midi: playerEventsToMIDI(events, timebase),
  }))
}

export const renderAudio = async (
  soundFontData: ArrayBuffer,
  events: readonly PlayerEvent[],
  timebase: number,
  sampleRate: number,
  options: {
    cancel?: () => boolean
    waitForEventLoop?: () => Promise<void>
    onProgress?: (numFrames: number, totalFrames: number) => void
    systemParameters?: Partial<GlobalSystemParameter>
    // Single instruments that the song plays besides the SoundFont
    instruments?: readonly LoadedInstrument[]
  },
): Promise<AudioBuffer> => {
  await options.waitForEventLoop?.()
  // Init midi and calculate durations
  const parts = createParts(
    soundFontData,
    options.instruments ?? [],
    events,
    timebase,
  )
  const totalSeconds = Math.max(...parts.map((p) => p.midi.duration)) + 2
  const sampleCount = Math.max(1, Math.ceil(totalSeconds * sampleRate))
  options.onProgress?.(0, sampleCount)

  // Init context and synth
  const offline = new OfflineAudioContext({
    numberOfChannels: 2,
    length: sampleCount,
    sampleRate,
  })
  await setupWorklet(offline)

  const synths: WorkletSynthesizer[] = []
  for (const { soundBanks, midi } of parts) {
    const synth = new WorkletSynthesizer(offline, {
      eventsEnabled: false,
    })
    synths.push(synth)
    synth.connect(offline.destination)
    await synth.startOfflineRender({
      midiSequence: BasicMIDI.copyFrom(midi),
      loopCount: 0,
      soundBankList: soundBanks.map((data) => ({
        soundBankBuffer: data.slice(0),
        bankOffset: 0,
      })),
      sequencerOptions: {
        skipToFirstNoteOn: false,
      },
    })
    await synth.isReady
    if (options.systemParameters !== undefined) {
      // The lib says not to send anything before startOfflineRender, so the
      // parameters go after it. getSnapshot is a round trip, which makes sure
      // the processor has applied them before rendering starts. It can't hang
      // here, startOfflineRender just waited for a reply on the same port.
      // The offline render allocates voices as needed. Lowering the cap on top
      // of that makes it skip new voices, so export would lose notes.
      const { voiceCap: _voiceCap, ...parameters } = options.systemParameters
      applySystemParameters(synth, parameters)
      await synth.getSnapshot()
    }
  }

  const progressTimer = setInterval(async () => {
    if (options.cancel?.()) {
      clearInterval(progressTimer)
    }
    options.onProgress?.(offline.currentTime * sampleRate, sampleCount)
  }, 200)

  try {
    await options.waitForEventLoop?.()
    const buffer = await offline.startRendering()
    await options.waitForEventLoop?.()
    options.onProgress?.(sampleCount, sampleCount)
    if (options.cancel?.()) {
      throw new DOMException("Audio export cancelled", "AbortError")
    }
    return buffer
  } finally {
    clearInterval(progressTimer)
    synths.forEach((synth) => synth.destroy())
  }
}
