import { act, renderHook } from "@testing-library/react"
import { afterEach, beforeEach, expect, it, vi } from "vitest"
import { songStore } from "../../../services/services"
import { setKnownVersion, whileSaving } from "../cloudSongVersion"
import { useCloudSongUpdate } from "./useCloudSongUpdate"

const { watchSong, stop, auth } = vi.hoisted(() => ({
  watchSong: vi.fn(),
  stop: vi.fn(),
  auth: { account: { id: "alice" } as { id: string } | null },
}))
vi.mock("../../../services/cloud", () => ({ cloud: { watchSong } }))
vi.mock("../../../hooks/useAuth", () => ({ useAuth: () => auth }))

const OLD = "2026-12-28T00:00:00.000Z"
const NEW = "2026-12-28T00:00:01.000Z"

beforeEach(() => {
  watchSong.mockReset().mockReturnValue(stop)
  stop.mockReset()
  auth.account = { id: "alice" }
  songStore.song.cloudSongId = "a"
  setKnownVersion("a", OLD)
})

afterEach(() => {
  songStore.song.cloudSongId = null
})

const render = () => renderHook(useCloudSongUpdate)
const save = (updatedAt: string) =>
  act(() => watchSong.mock.lastCall?.[1](updatedAt))

it("tells when somebody else saved the song, until it is loaded", () => {
  const { result } = render()
  save(OLD)
  expect(result.current).toBeNull()
  save(NEW)
  expect(result.current).toBe(NEW)
  act(() => setKnownVersion("a", NEW))
  expect(result.current).toBeNull()
})

it("does not mistake the own save for one of somebody else", async () => {
  const { result } = render()
  await act(() =>
    whileSaving(async () => {
      // Often arrives before the answer of the API
      save(NEW)
      expect(result.current).toBeNull()
      setKnownVersion("a", NEW)
    }),
  )
  expect(result.current).toBeNull()
})

it("only watches the open song of a person who is signed in", () => {
  const { result, rerender, unmount } = render()
  save(NEW)
  act(() => {
    songStore.song.cloudSongId = "b"
  })
  expect(stop).toHaveBeenCalledTimes(1)
  expect(watchSong.mock.lastCall?.[0]).toBe("b")
  expect(result.current).toBeNull()

  auth.account = null
  rerender()
  expect(stop).toHaveBeenCalledTimes(2)
  expect(watchSong).toHaveBeenCalledTimes(2)
  unmount()
})
