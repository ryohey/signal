import { emptySong, SongStore, type Track } from "@signal-app/core"
import { act, renderHook } from "@testing-library/react"
import { type ReactNode, StrictMode } from "react"
import { describe, expect, it, vi } from "vitest"
import type RootStore from "../stores/RootStore"
import { StoreContext } from "./useStores"
import { useTrackEditor } from "./useTrackEditor"

const createWrapper = (songStore: SongStore) => {
  const rootStore = { songStore } as unknown as RootStore
  return ({ children }: { children: ReactNode }) => (
    <StrictMode>
      <StoreContext value={rootStore}>{children}</StoreContext>
    </StrictMode>
  )
}

const dispose = vi.fn()
const createEditor = (track: Track, label: string) => ({
  track,
  label,
  dispose,
})

describe("useTrackEditor", () => {
  it("creates an editor for the track and re-creates it when the song is replaced", () => {
    dispose.mockClear()
    const songStore = new SongStore()
    const trackId = songStore.song.tracks[1].id
    const { result } = renderHook(
      () => useTrackEditor(trackId, createEditor, "a"),
      { wrapper: createWrapper(songStore) },
    )

    expect(result.current?.track).toBe(songStore.song.tracks[1])
    expect(result.current?.label).toBe("a")

    const newSong = emptySong()
    act(() => {
      songStore.song = newSong
    })
    expect(result.current?.track).toBe(newSong.tracks[1])
  })

  it("disposes the editor when it is re-created or unmounted", () => {
    const songStore = new SongStore()
    const trackId = songStore.song.tracks[1].id
    const { result, rerender, unmount } = renderHook(
      ({ label }) => useTrackEditor(trackId, createEditor, label),
      { wrapper: createWrapper(songStore), initialProps: { label: "a" } },
    )
    dispose.mockClear()

    rerender({ label: "b" })
    expect(result.current?.label).toBe("b")
    expect(dispose).toHaveBeenCalledTimes(1)

    unmount()
    expect(dispose).toHaveBeenCalledTimes(2)
  })

  it("returns undefined when the track does not exist", () => {
    const songStore = new SongStore()
    const { result } = renderHook(
      () => useTrackEditor(999 as Track["id"], createEditor, "a"),
      { wrapper: createWrapper(songStore) },
    )
    expect(result.current).toBeUndefined()
  })
})
