import { emptySong, SongStore } from "@signal-app/core"
import { afterEach, beforeEach, expect, it, vi } from "vitest"
import { AutoSaveService } from "./AutoSaveService"

beforeEach(() => {
  vi.useFakeTimers()
})
afterEach(() => {
  vi.restoreAllMocks()
  vi.useRealTimers()
  localStorage.clear()
})

const setup = () => {
  const store = new SongStore()
  store.song.isSaved = false
  const service = new AutoSaveService(store)
  const write = vi.spyOn(Storage.prototype, "setItem")
  service.startAutoSave()
  return { store, service, write }
}
const tick = () => vi.advanceTimersByTime(10000)

it("writes once per change and tracks a different dirty song", () => {
  const { store, write } = setup()
  tick()
  tick()
  expect(write).toHaveBeenCalledTimes(1)
  store.song.name = "new"
  tick()
  expect(write).toHaveBeenCalledTimes(2)
  store.song = emptySong()
  store.song.isSaved = false
  tick()
  expect(write).toHaveBeenCalledTimes(3)
})

it("retries failed writes until one succeeds", () => {
  const { write } = setup()
  write.mockImplementationOnce(() => {
    throw new Error("quota")
  })
  tick()
  tick()
  tick()
  expect(write).toHaveBeenCalledTimes(2)
})

it("keeps the restored snapshot until edited", () => {
  const { store, service, write } = setup()
  tick()
  const restored = service.restore()
  if (!restored) {
    throw new Error("missing snapshot")
  }
  store.song = restored
  restored.isSaved = false
  tick()
  expect(write).toHaveBeenCalledTimes(1)
  restored.name = "edited"
  tick()
  expect(write).toHaveBeenCalledTimes(2)
})

it("captures edits made while stopped and replaces cleared data", () => {
  const { store, service, write } = setup()
  tick()
  service.stopAutoSave()
  store.song.name = "offline"
  tick()
  expect(write).toHaveBeenCalledTimes(1)
  service.startAutoSave()
  tick()
  tick()
  expect(write).toHaveBeenCalledTimes(2)
  service.clearAutoSave()
  tick()
  expect(service.hasAutoSavedSong()).toBe(true)
})

it("releases the snapshot listener on replacement and stop", () => {
  const { store, service } = setup()
  const first = vi.fn()
  vi.spyOn(store.song.onContentChanged, "subscribe").mockReturnValue(first)
  tick()
  tick()
  expect(first).not.toHaveBeenCalled()

  store.song = emptySong()
  store.song.isSaved = false
  const second = vi.fn()
  vi.spyOn(store.song.onContentChanged, "subscribe").mockReturnValue(second)
  tick()
  expect(first).toHaveBeenCalledTimes(1)
  service.stopAutoSave()
  expect(second).toHaveBeenCalledTimes(1)
})

it("keeps local recovery and uploads only changed cloud drafts", async () => {
  const store = new SongStore()
  const upload = vi.fn().mockResolvedValue(undefined)
  const service = new AutoSaveService(store, upload)
  service.startAutoSave()
  store.song.isSaved = false
  await vi.advanceTimersByTimeAsync(10000)
  expect(service.hasAutoSavedSong()).toBe(true)
  expect(upload).not.toHaveBeenCalled()
  store.song.cloudSongId = "cloud"
  await vi.advanceTimersByTimeAsync(90000)
  expect(upload).toHaveBeenCalledTimes(1)
  store.song.name = "Take two"
  await vi.advanceTimersByTimeAsync(10000)
  expect(upload).toHaveBeenLastCalledWith(
    "cloud",
    "Take two",
    expect.anything(),
  )
  store.song.name = "Take three"
  await vi.advanceTimersByTimeAsync(20000)
  expect(upload).toHaveBeenCalledTimes(2)
  await vi.advanceTimersByTimeAsync(40000)
  expect(upload).toHaveBeenCalledTimes(3)
  expect(store.song.isSaved).toBe(false)
  service.stopAutoSave()
})

it("retries failed uploads without clearing the local copy", async () => {
  vi.spyOn(console, "warn").mockImplementation(() => {})
  const store = new SongStore()
  store.song.cloudSongId = "cloud"
  store.song.isSaved = false
  const upload = vi
    .fn()
    .mockRejectedValueOnce(new Error("offline"))
    .mockResolvedValue(undefined)
  const service = new AutoSaveService(store, upload)
  service.startAutoSave()
  await vi.advanceTimersByTimeAsync(20000)
  expect(upload).toHaveBeenCalledTimes(2)
  expect(service.hasAutoSavedSong()).toBe(true)
  service.stopAutoSave()
})
