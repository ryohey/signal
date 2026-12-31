import { expect, it, vi } from "vitest"
import { renderAudio } from "./renderAudio.js"

const destroy = vi.hoisted(() => vi.fn())
vi.mock("./playerEventsToMidi.js", () => ({
  playerEventsToMIDI: () => ({ duration: 0 }),
}))
vi.mock("spessasynth_core", () => ({ BasicMIDI: { copyFrom: vi.fn() } }))
vi.mock("spessasynth_lib", () => ({
  WorkletSynthesizer: class {
    private rejectReady!: (error: Error) => void
    // The real synth rejects this in destroy(). Vitest fails the run if nobody
    // handles it.
    isReady = new Promise<void>((_, reject) => {
      this.rejectReady = reject
    })
    connect = vi.fn()
    startOfflineRender = vi
      .fn()
      .mockRejectedValue(new Error("invalid sound bank"))
    destroy = () => {
      destroy()
      this.rejectReady(new Error("The synthesizer has been destroyed."))
    }
  },
}))

it("destroys the offline synth when initialization fails", async () => {
  vi.stubGlobal(
    "OfflineAudioContext",
    class {
      audioWorklet = { addModule: vi.fn() }
    },
  )
  try {
    await expect(
      renderAudio(new ArrayBuffer(0), [], 480, 44100, {}),
    ).rejects.toThrow("invalid sound bank")
    expect(destroy).toHaveBeenCalledTimes(1)
  } finally {
    vi.unstubAllGlobals()
  }
})
