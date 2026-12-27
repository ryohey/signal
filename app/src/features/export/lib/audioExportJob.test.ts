import { renderAudio } from "@signal-app/player"
import { expect, it, vi } from "vitest"
import { startAudioExport } from "./audioExportJob"
import { encodeMp3, encodeWAV } from "./encodeAudio"

vi.mock("@signal-app/player", () => ({ renderAudio: vi.fn() }))
vi.mock("./encodeAudio", () => ({ encodeMp3: vi.fn(), encodeWAV: vi.fn() }))

const input = {
  soundFontData: new ArrayBuffer(0),
  events: [],
  timebase: 480,
  sampleRate: 44100,
  systemParameters: {},
}

it("produces an encoded file and reports fractional progress without a UI", async () => {
  const progress = vi.fn()
  const buffer = {} as AudioBuffer
  vi.mocked(renderAudio).mockImplementationOnce(async (...args) => {
    args[4].onProgress?.(1, 4)
    return buffer
  })
  vi.mocked(encodeMp3).mockResolvedValueOnce(new Uint8Array([1, 2]))
  const job = startAudioExport({ ...input, format: "MP3" }, progress)
  const file = await job.result
  expect(progress).toHaveBeenCalledWith(0.25)
  expect(encodeMp3).toHaveBeenCalledWith(buffer)
  expect(file).toMatchObject({ name: "song.mp3", type: "audio/mp3", size: 2 })
})

it("does not encode a canceled render even if the renderer resolves", async () => {
  const job = startAudioExport({ ...input, format: "WAV" }, vi.fn())
  job.cancel()
  await expect(job.result).rejects.toMatchObject({ name: "AbortError" })
  expect(encodeWAV).not.toHaveBeenCalled()
})
