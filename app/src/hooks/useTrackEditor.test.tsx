import { emptySong, type Track } from "@signal-app/core"
import { act, renderHook } from "@testing-library/react"
import { type ReactNode, StrictMode } from "react"
import { describe, expect, it, vi } from "vitest"
import { songStore } from "../services/services"
import { useDisposableTrackEditor, useTrackEditor } from "./useTrackEditor"

const wrapper = ({ children }: { children: ReactNode }) => (
  <StrictMode>{children}</StrictMode>
)

const dispose = vi.fn()
const createEditor = (track: Track, label: string) => ({
  track,
  label,
  dispose,
})

describe("useTrackEditor", () => {
  it("creates an editor for the track and re-creates it when the song is replaced", () => {
    dispose.mockClear()
    songStore.song = emptySong()
    const trackId = songStore.song.tracks[1].id
    const { result } = renderHook(
      () => useTrackEditor(trackId, createEditor, "a"),
      { wrapper },
    )

    expect(result.current?.track).toBe(songStore.song.tracks[1])
    expect(result.current?.label).toBe("a")

    const newSong = emptySong()
    act(() => {
      songStore.song = newSong
    })
    expect(result.current?.track).toBe(newSong.tracks[1])
  })

  it("creates the editor during the first render", () => {
    songStore.song = emptySong()
    const trackId = songStore.song.tracks[1].id
    const labels: (string | undefined)[] = []
    renderHook(
      () => {
        const editor = useTrackEditor(trackId, createEditor, "a")
        labels.push(editor?.label)
        return editor
      },
      { wrapper },
    )
    expect(labels[0]).toBe("a")
  })

  it("returns the same editor while the track and args are unchanged", () => {
    songStore.song = emptySong()
    const trackId = songStore.song.tracks[1].id
    const { result, rerender } = renderHook(
      () => useTrackEditor(trackId, createEditor, "a"),
      { wrapper },
    )
    const editor = result.current
    rerender()
    expect(result.current).toBe(editor)
  })

  it("returns undefined when the track does not exist", () => {
    songStore.song = emptySong()
    const { result } = renderHook(
      () => useTrackEditor(999 as Track["id"], createEditor, "a"),
      { wrapper },
    )
    expect(result.current).toBeUndefined()
  })
})

describe("useDisposableTrackEditor", () => {
  it("disposes the editor when it is re-created or unmounted", () => {
    songStore.song = emptySong()
    const trackId = songStore.song.tracks[1].id
    const { result, rerender, unmount } = renderHook(
      ({ label }) => useDisposableTrackEditor(trackId, createEditor, label),
      { wrapper, initialProps: { label: "a" } },
    )
    dispose.mockClear()

    rerender({ label: "b" })
    expect(result.current?.label).toBe("b")
    expect(dispose).toHaveBeenCalledTimes(1)

    unmount()
    expect(dispose).toHaveBeenCalledTimes(2)
  })
})
