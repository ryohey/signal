import { emptySong, SongStore, type TrackId } from "@signal-app/core"
import { act, renderHook } from "@testing-library/react"
import type { ReactNode } from "react"
import { describe, expect, it, vi } from "vitest"
import type RootStore from "../stores/RootStore"
import { StoreContext } from "./useStores"
import { useTrackCallback } from "./useTrackCallback"
import { useTrackSelector } from "./useTrackSelector"

const createWrapper = (songStore: SongStore) => {
  const rootStore = { songStore } as unknown as RootStore
  return ({ children }: { children: ReactNode }) => (
    <StoreContext value={rootStore}>{children}</StoreContext>
  )
}

const firstTrackId = (songStore: SongStore) => songStore.song.tracks[1].id

describe("useTrackSelector", () => {
  it("returns the selected value and updates when it changes", () => {
    const songStore = new SongStore()
    const trackId = firstTrackId(songStore)
    const { result } = renderHook(
      () => useTrackSelector(trackId, (t) => t.channel),
      { wrapper: createWrapper(songStore) },
    )

    expect(result.current).toBe(0)
    act(() => {
      songStore.song.tracks[1].channel = 3
    })
    expect(result.current).toBe(3)
  })

  it("follows the track after the song is replaced", () => {
    const songStore = new SongStore()
    const trackId = firstTrackId(songStore)
    const { result } = renderHook(
      () => useTrackSelector(trackId, (t) => t.channel),
      { wrapper: createWrapper(songStore) },
    )

    const newSong = emptySong()
    newSong.tracks[1].channel = 5
    act(() => {
      songStore.song = newSong
    })
    expect(result.current).toBe(5)

    act(() => {
      newSong.tracks[1].channel = 6
    })
    expect(result.current).toBe(6)
  })

  it("returns undefined when the track does not exist", () => {
    const songStore = new SongStore()
    const { result } = renderHook(
      () => useTrackSelector(999 as TrackId, (t) => t.channel),
      { wrapper: createWrapper(songStore) },
    )
    expect(result.current).toBeUndefined()
  })

  it("does not re-render on event changes", () => {
    const songStore = new SongStore()
    const trackId = firstTrackId(songStore)
    const render = vi.fn()
    renderHook(
      () => {
        render()
        return useTrackSelector(trackId, (t) => t.channel)
      },
      { wrapper: createWrapper(songStore) },
    )

    render.mockClear()
    act(() => {
      songStore.song.tracks[1].setTempo(100, 0)
    })
    expect(render).not.toHaveBeenCalled()
  })
})

describe("useTrackCallback", () => {
  it("passes the current track at call time", () => {
    const songStore = new SongStore()
    const trackId = firstTrackId(songStore)
    const { result } = renderHook(
      () =>
        useTrackCallback(trackId, (track, channel: number) => {
          track.channel = channel
        }),
      { wrapper: createWrapper(songStore) },
    )

    const newSong = emptySong()
    songStore.song = newSong
    result.current(7)
    expect(newSong.getTrack(trackId)?.channel).toBe(7)
  })
})

// Type-level checks: selectors must not return core objects
export function _typeChecks(trackId: TrackId) {
  // @ts-expect-error
  useTrackSelector(trackId, (t) => t)
}
