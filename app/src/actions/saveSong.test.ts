import { emptySong } from "@signal-app/core"
import { describe, expect, it, vi } from "vitest"
import { downloadSongAsMidi } from "../midi/downloadSongAsMidi"
import { saveSong } from "./saveSong"

vi.mock("../midi/downloadSongAsMidi", () => ({
  downloadSongAsMidi: vi.fn(),
}))

describe("saveSong", () => {
  it("marks the song as saved, notifies auto save and downloads it", () => {
    const song = emptySong()
    song.isSaved = false
    const autoSaveService = { onUserExplicitAction: vi.fn() }

    saveSong({ songStore: { song }, autoSaveService })

    expect(song.isSaved).toBe(true)
    expect(autoSaveService.onUserExplicitAction).toHaveBeenCalled()
    expect(downloadSongAsMidi).toHaveBeenCalledWith(song)
  })
})

it("keeps recovery when starting a download throws", () => {
  const song = emptySong()
  song.isSaved = false
  const autoSaveService = { onUserExplicitAction: vi.fn() }
  vi.mocked(downloadSongAsMidi).mockImplementationOnce(() => {
    throw new Error("blocked")
  })
  expect(() => saveSong({ songStore: { song }, autoSaveService })).toThrow(
    "blocked",
  )
  expect(song.isSaved).toBe(false)
  expect(autoSaveService.onUserExplicitAction).not.toHaveBeenCalled()
})
