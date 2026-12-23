import { describe, expect, it, vi } from "vitest"
import { toggleRecording } from "./toggleRecording"

const setup = (isRecording: boolean) => ({
  player: { play: vi.fn(), stop: vi.fn() },
  midiRecorder: { isRecording, start: vi.fn(), stop: vi.fn() },
})

describe("toggleRecording", () => {
  it("starts recording and playback when not recording", () => {
    const { player, midiRecorder } = setup(false)
    toggleRecording({ player, midiRecorder })
    expect(midiRecorder.start).toHaveBeenCalled()
    expect(player.play).toHaveBeenCalled()
    expect(midiRecorder.stop).not.toHaveBeenCalled()
  })

  it("stops recording and playback when recording", () => {
    const { player, midiRecorder } = setup(true)
    toggleRecording({ player, midiRecorder })
    expect(midiRecorder.stop).toHaveBeenCalled()
    expect(player.stop).toHaveBeenCalled()
    expect(midiRecorder.start).not.toHaveBeenCalled()
  })
})
