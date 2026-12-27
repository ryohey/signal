import {
  type GlobalSystemParameter,
  type PlayerEvent,
  renderAudio,
} from "@signal-app/player"
import { encodeMp3, encodeWAV } from "./encodeAudio"

const encoders = {
  WAV: { encode: encodeWAV, ext: "wav", mimeType: "audio/wav" },
  MP3: { encode: encodeMp3, ext: "mp3", mimeType: "audio/mp3" },
}

export type AudioExportInput = {
  format: keyof typeof encoders
  soundFontData: ArrayBuffer
  events: readonly PlayerEvent[]
  timebase: number
  sampleRate: number
  systemParameters: Partial<GlobalSystemParameter>
}

export function startAudioExport(
  input: AudioExportInput,
  onProgress: (fraction: number) => void,
) {
  const controller = new AbortController()
  return {
    cancel: () => controller.abort(),
    result: exportAudio(input, controller.signal, onProgress),
  }
}

async function exportAudio(
  input: AudioExportInput,
  signal: AbortSignal,
  onProgress: (fraction: number) => void,
) {
  const buffer = await renderAudio(
    input.soundFontData,
    input.events,
    input.timebase,
    input.sampleRate,
    {
      systemParameters: input.systemParameters,
      cancel: () => signal.aborted,
      waitForEventLoop: () =>
        new Promise<void>((resolve) => requestAnimationFrame(() => resolve())),
      onProgress: (frames, total) => onProgress(frames / total),
    },
  )
  signal.throwIfAborted()
  const encoder = encoders[input.format]
  const bytes = await encoder.encode(buffer)
  signal.throwIfAborted()
  return new File([bytes as BlobPart], "song." + encoder.ext, {
    type: encoder.mimeType,
  })
}
