import { emptySong } from "@signal-app/core"
import { act, renderHook } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { player, songStore } from "../services/services"
import { useTrackPatch } from "./useTrackPatch"

const patch = (programNumber: number, bankMSB = 0) => ({
  programNumber,
  bankMSB,
  bankLSB: 0,
})

const setup = () => {
  songStore.song = emptySong()
  player.position = 0
  const track = songStore.song.tracks[1]
  track.insertPatchAt(0, patch(10))
  track.insertPatchAt(960, patch(20))
  return { track }
}

describe("useTrackPatch", () => {
  it("returns the patch at the playback position", () => {
    const { track } = setup()
    const { result } = renderHook(() => useTrackPatch(track.id))

    expect(result.current).toEqual(patch(10))
    act(() => {
      player.position = 960
    })
    expect(result.current).toEqual(patch(20))
  })

  it("re-renders only when the patch changes", () => {
    const { track } = setup()
    const render = vi.fn()
    renderHook(() => {
      render()
      return useTrackPatch(track.id)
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
    const { result } = renderHook(() => useTrackPatch(track.id))

    act(() => {
      track.setPatchAt(0, patch(30, 8))
    })
    expect(result.current).toEqual(patch(30, 8))
  })
})
