import { describe, expect, it, vi } from "vitest"
import { toggleRecording } from "./toggleRecording"

const setup = (isRecording: boolean) => ({
  player: { play: vi.fn(), stop: vi.fn() },
  midiRecorder: { isRecording, start: vi.fn(), stop: vi.fn() },
  pushHistory: vi.fn(),
})

describe("toggleRecording", () => {
  it("starts recording and playback when not recording", () => {
    const { player, midiRecorder, pushHistory } = setup(false)
    toggleRecording({ player, midiRecorder, pushHistory })
    expect(midiRecorder.start).toHaveBeenCalled()
    expect(player.play).toHaveBeenCalled()
    expect(pushHistory).toHaveBeenCalledBefore(midiRecorder.start)
    expect(midiRecorder.stop).not.toHaveBeenCalled()
  })

  it("stops recording and playback when recording", () => {
    const { player, midiRecorder, pushHistory } = setup(true)
    toggleRecording({ player, midiRecorder, pushHistory })
    expect(midiRecorder.stop).toHaveBeenCalled()
    expect(player.stop).toHaveBeenCalled()
    expect(pushHistory).not.toHaveBeenCalled()
    expect(midiRecorder.start).not.toHaveBeenCalled()
  })
})
