import { emptySong, SongStore } from "@signal-app/core"
import { act, renderHook } from "@testing-library/react"
import type { ReactNode } from "react"
import { describe, expect, it, vi } from "vitest"
import type RootStore from "../stores/RootStore"
import { useSongCallback } from "./useSongCallback"
import { useSongSelector } from "./useSongSelector"
import { StoreContext } from "./useStores"

const createWrapper = (songStore: SongStore) => {
  const rootStore = { songStore } as unknown as RootStore
  return ({ children }: { children: ReactNode }) => (
    <StoreContext value={rootStore}>{children}</StoreContext>
  )
}

describe("useSongSelector", () => {
  it("returns the selected value and updates when it changes", () => {
    const songStore = new SongStore()
    const { result } = renderHook(() => useSongSelector((s) => s.name), {
      wrapper: createWrapper(songStore),
    })

    expect(result.current).toBe("")
    act(() => {
      songStore.song.name = "foo"
    })
    expect(result.current).toBe("foo")
  })

  it("follows the replaced song", () => {
    const songStore = new SongStore()
    const { result } = renderHook(() => useSongSelector((s) => s.name), {
      wrapper: createWrapper(songStore),
    })

    const newSong = emptySong()
    newSong.name = "new"
    act(() => {
      songStore.song = newSong
    })
    expect(result.current).toBe("new")
  })

  it("does not re-render when an unselected attribute changes", () => {
    const songStore = new SongStore()
    const render = vi.fn()
    renderHook(
      () => {
        render()
        return useSongSelector((s) => s.name)
      },
      { wrapper: createWrapper(songStore) },
    )

    render.mockClear()
    act(() => {
      songStore.song.filepath = "foo.mid"
    })
    expect(render).not.toHaveBeenCalled()
  })
})

describe("useSongCallback", () => {
  it("passes the current song at call time", () => {
    const songStore = new SongStore()
    const { result } = renderHook(
      () =>
        useSongCallback((song, name: string) => {
          song.name = name
        }),
      { wrapper: createWrapper(songStore) },
    )

    const newSong = emptySong()
    songStore.song = newSong
    result.current("foo")
    expect(newSong.name).toBe("foo")
  })
})

// Type-level checks: selectors must not return core objects
export function _typeChecks() {
  // @ts-expect-error
  useSongSelector((s) => s)
  // @ts-expect-error
  useSongSelector((s) => s.tracks)
  // @ts-expect-error
  useSongSelector((s) => s.tracks[0])
  // @ts-expect-error
  useSongSelector((s) => s.conductorTrack)
}
