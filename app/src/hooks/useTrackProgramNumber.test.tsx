import { emptySong } from "@signal-app/core"
import { act, renderHook } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { player, songStore } from "../services/services"
import { useTrackProgramNumber } from "./useTrackProgramNumber"

const setup = () => {
  songStore.song = emptySong()
  player.position = 0
  const track = songStore.song.tracks[1]
  track.insertProgramChangeAt(0, 10)
  track.insertProgramChangeAt(960, 20)
  return { track }
}

describe("useTrackProgramNumber", () => {
  it("returns the program number at the playback position", () => {
    const { track } = setup()
    const { result } = renderHook(() => useTrackProgramNumber(track.id))

    expect(result.current).toBe(10)
    act(() => {
      player.position = 960
    })
    expect(result.current).toBe(20)
  })

  it("re-renders only when the program number changes", () => {
    const { track } = setup()
    const render = vi.fn()
    renderHook(() => {
      render()
      return useTrackProgramNumber(track.id)
    })

    render.mockClear()
    for (const tick of [100, 200, 300]) {
      act(() => {
        player.position = tick
      })
    }
    expect(render).not.toHaveBeenCalled()

    act(() => {
      player.position = 1000
    })
    expect(render).toHaveBeenCalled()
  })

  it("updates when program change events change", () => {
    const { track } = setup()
    const { result } = renderHook(() => useTrackProgramNumber(track.id))

    act(() => {
      track.setProgramNumberAt(0, 30)
    })
    expect(result.current).toBe(30)
  })
})
