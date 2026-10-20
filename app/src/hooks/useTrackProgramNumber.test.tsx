import { emptySong } from "@signal-app/core"
import { Emitter } from "@signal-app/observable"
import { act, renderHook } from "@testing-library/react"
import type { ReactNode } from "react"
import { describe, expect, it, vi } from "vitest"
import { songStore } from "../services/services"
import type RootStore from "../stores/RootStore"
import { StoreContext } from "./useStores"
import { useTrackProgramNumber } from "./useTrackProgramNumber"

const createFakePlayer = () => {
  const onPositionChanged = new Emitter()
  let position = 0
  return {
    onPositionChanged,
    get position() {
      return position
    },
    set position(tick: number) {
      position = tick
      onPositionChanged.emit()
    },
  }
}

const setup = () => {
  songStore.song = emptySong()
  const player = createFakePlayer()
  const rootStore = { songStore, player } as unknown as RootStore
  const wrapper = ({ children }: { children: ReactNode }) => (
    <StoreContext value={rootStore}>{children}</StoreContext>
  )
  const track = songStore.song.tracks[1]
  track.insertProgramChangeAt(0, 10)
  track.insertProgramChangeAt(960, 20)
  return { songStore, player, track, wrapper }
}

describe("useTrackProgramNumber", () => {
  it("returns the program number at the playback position", () => {
    const { player, track, wrapper } = setup()
    const { result } = renderHook(() => useTrackProgramNumber(track.id), {
      wrapper,
    })

    expect(result.current).toBe(10)
    act(() => {
      player.position = 960
    })
    expect(result.current).toBe(20)
  })

  it("re-renders only when the program number changes", () => {
    const { player, track, wrapper } = setup()
    const render = vi.fn()
    renderHook(
      () => {
        render()
        return useTrackProgramNumber(track.id)
      },
      { wrapper },
    )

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
    const { track, wrapper } = setup()
    const { result } = renderHook(() => useTrackProgramNumber(track.id), {
      wrapper,
    })

    act(() => {
      track.setProgramNumberAt(0, 30)
    })
    expect(result.current).toBe(30)
  })
})
