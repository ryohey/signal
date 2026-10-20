import { emptySong } from "@signal-app/core"
import { act, renderHook } from "@testing-library/react"
import { describe, expect, it, vi } from "vitest"
import { songStore } from "../services/services"
import { useSongCallback } from "./useSongCallback"
import { useSongSelector } from "./useSongSelector"

describe("useSongSelector", () => {
  it("returns the selected value and updates when it changes", () => {
    songStore.song = emptySong()
    const { result } = renderHook(() => useSongSelector((s) => s.name), {})

    expect(result.current).toBe("")
    act(() => {
      songStore.song.name = "foo"
    })
    expect(result.current).toBe("foo")
  })

  it("follows the replaced song", () => {
    songStore.song = emptySong()
    const { result } = renderHook(() => useSongSelector((s) => s.name), {})

    const newSong = emptySong()
    newSong.name = "new"
    act(() => {
      songStore.song = newSong
    })
    expect(result.current).toBe("new")
  })

  it("does not re-render when an unselected attribute changes", () => {
    songStore.song = emptySong()
    const render = vi.fn()
    renderHook(() => {
      render()
      return useSongSelector((s) => s.name)
    })

    render.mockClear()
    act(() => {
      songStore.song.filepath = "foo.mid"
    })
    expect(render).not.toHaveBeenCalled()
  })
})

describe("useSongCallback", () => {
  it("passes the current song at call time", () => {
    songStore.song = emptySong()
    const { result } = renderHook(() =>
      useSongCallback((song, name: string) => {
        song.name = name
      }),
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
