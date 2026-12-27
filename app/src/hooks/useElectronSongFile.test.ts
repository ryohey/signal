import { emptySong } from "@signal-app/core"
import { renderHook } from "@testing-library/react"
import { beforeEach, expect, it, vi } from "vitest"
import { songStore } from "../services/services"
import { useElectronSongFile } from "./useElectronSongFile"

const clear = vi.hoisted(() => vi.fn())
vi.mock("../services/services", () => ({
  songStore: {},
  autoSaveService: { onUserExplicitAction: clear },
}))
vi.mock("../actions", () => ({ useSetSong: vi.fn() }))
vi.mock("../actions/file", () => ({ songFromArrayBuffer: vi.fn() }))
vi.mock("../localize/useLocalization", () => ({ useLocalization: vi.fn() }))

const saveFile = vi.fn()
const showSaveDialog = vi.fn()
beforeEach(() => {
  vi.clearAllMocks()
  songStore.song = emptySong()
  songStore.song.filepath = "a.mid"
  songStore.song.isSaved = false
  vi.stubGlobal("electronAPI", {
    saveFile,
    showSaveDialog,
    addRecentDocument: vi.fn(),
  })
  showSaveDialog.mockResolvedValue({ path: "copy.mid" })
})

it("does not assign the previous path to a replacement song", async () => {
  const pending = renderHook(useElectronSongFile).result.current.saveSong()
  songStore.song = emptySong()
  songStore.song.isSaved = false
  await pending
  expect(songStore.song.filepath).not.toBe("a.mid")
  expect(songStore.song.isSaved).toBe(false)
  expect(clear).not.toHaveBeenCalled()
})

it("abandons the dialog when the song changes", async () => {
  const pending = renderHook(useElectronSongFile).result.current.saveAsSong()
  songStore.song = emptySong()
  await pending
  expect(saveFile).not.toHaveBeenCalled()
})

it("does not clear later edits", async () => {
  const pending = renderHook(useElectronSongFile).result.current.saveSong()
  songStore.song.name = "edited"
  await pending
  expect(songStore.song.isSaved).toBe(false)
  expect(clear).not.toHaveBeenCalled()
})

it("prevents overlapping writes from separate callers and allows the next save", async () => {
  const first = renderHook(useElectronSongFile).result.current
  const second = renderHook(useElectronSongFile).result.current
  await Promise.all([first.saveSong(), second.saveSong()])
  expect(saveFile).toHaveBeenCalledTimes(1)
  await second.saveAsSong()
  expect(songStore.song.filepath).toBe("copy.mid")
  expect(clear).toHaveBeenCalledTimes(2)
})
