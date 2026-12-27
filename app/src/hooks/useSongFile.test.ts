import { emptySong } from "@signal-app/core"
import { renderHook } from "@testing-library/react"
import { beforeEach, expect, it, vi } from "vitest"
import { exportFile } from "../actions/file"
import { writeFile } from "../services/fs-helper"
import { songStore } from "../services/services"
import { useSongFile } from "./useSongFile"

const clear = vi.hoisted(() => vi.fn())
vi.mock("../services/services", () => ({
  songStore: {},
  autoSaveService: { onUserExplicitAction: clear },
}))
vi.mock("../services/fs-helper", () => ({ writeFile: vi.fn() }))
vi.mock("../actions", () => ({
  useCreateSong: vi.fn(),
  useOpenSong: vi.fn(),
  useSetSong: vi.fn(),
}))
vi.mock("../actions/song", () => ({ useSetSong: vi.fn() }))
vi.mock("../localize/useLocalization", () => ({ useLocalization: vi.fn() }))
vi.mock("dialog-hooks", () => ({ useToast: vi.fn() }))

const handle = { name: "new.mid" } as FileSystemFileHandle
beforeEach(() => {
  vi.clearAllMocks()
  songStore.song = emptySong()
  songStore.song.isSaved = false
  window.showSaveFilePicker = vi.fn().mockResolvedValue(handle)
})

it("keeps recovery on picker cancellation", async () => {
  vi.mocked(window.showSaveFilePicker).mockRejectedValueOnce(
    new DOMException("", "AbortError"),
  )
  await renderHook(useSongFile).result.current.saveSong()
  expect(clear).not.toHaveBeenCalled()
  expect(writeFile).not.toHaveBeenCalled()
})

it("keeps recovery on failed overwrite", async () => {
  songStore.song.fileHandle = handle
  vi.spyOn(window, "alert").mockImplementationOnce(() => {})
  vi.mocked(writeFile).mockRejectedValueOnce(new Error("full"))
  await renderHook(useSongFile).result.current.saveSong()
  expect(clear).not.toHaveBeenCalled()
  expect(songStore.song.isSaved).toBe(false)
})

it("clears recovery after both save as and overwrite", async () => {
  const files = renderHook(useSongFile).result.current
  await files.saveAsSong()
  expect(songStore.song.fileHandle).toBe(handle)
  songStore.song.name = "edited"
  await files.saveSong()
  expect(songStore.song.isSaved).toBe(true)
  expect(clear).toHaveBeenCalledTimes(2)
  expect(window.showSaveFilePicker).toHaveBeenCalledTimes(1)
})

it("preserves edits during a write", async () => {
  vi.mocked(writeFile).mockImplementationOnce(async () => {
    songStore.song.name = "later"
  })
  await renderHook(useSongFile).result.current.saveAsSong()
  expect(songStore.song.name).toBe("later")
  expect(songStore.song.isSaved).toBe(false)
  expect(clear).not.toHaveBeenCalled()
})

it("keeps recovery for a replacement song", async () => {
  songStore.song.fileHandle = handle
  const pending = renderHook(useSongFile).result.current.saveSong()
  songStore.song = emptySong()
  await pending
  expect(clear).not.toHaveBeenCalled()
})

it("exports a copy without changing the original", async () => {
  const song = songStore.song
  expect(await exportFile(song)).toBe(handle)
  expect(song.fileHandle).toBeNull()
  expect(song.isSaved).toBe(false)
})
