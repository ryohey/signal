import { emptySong, songToMidi } from "@signal-app/core"
import { renderHook } from "@testing-library/react"
import { beforeEach, expect, it, vi } from "vitest"
import { getCloudSong, getCloudSongMidi } from "../cloudSongs"
import { useLoadSongFromAddress } from "./cloudSong"

const getAccount = vi.hoisted(() => vi.fn())
vi.mock("../../../services/cloud", () => ({
  getCloud: () => ({ auth: { getAccount } }),
}))
vi.mock("../cloudSongs", () => ({
  getCloudSong: vi.fn(),
  getCloudSongMidi: vi.fn(),
}))
vi.mock("../../../hooks/useSongCallback", () => ({ useSongCallback: vi.fn() }))

const load = () => renderHook(useLoadSongFromAddress).result.current("abc")

beforeEach(() => {
  vi.mocked(getCloudSong).mockResolvedValue({
    id: "abc",
    name: "Morning",
    createdAt: "2026-12-27T00:00:00.000Z",
    updatedAt: "2026-12-27T00:00:00.000Z",
    publishedAt: "2026-12-27T00:00:00.000Z",
    isPublic: true,
    isHidden: false,
    playCount: 0,
    description: "",
    tags: [],
    author: { id: "alice", name: "Alice" },
  })
  vi.mocked(getCloudSongMidi).mockResolvedValue(
    new Uint8Array(songToMidi(emptySong())),
  )
})

it("saves the user's own song over the one in the cloud", async () => {
  getAccount.mockResolvedValue({ id: "alice" })
  expect(await load()).toMatchObject({
    name: "Morning",
    cloudSongId: "abc",
    isSaved: true,
  })
})

it.each([
  ["of somebody else", { id: "bob" }],
  ["without an account", null],
])("opens a public song %s as a new one", async (_, account) => {
  getAccount.mockResolvedValue(account)
  expect(await load()).toMatchObject({
    name: "Morning",
    cloudSongId: null,
    isSaved: true,
  })
})

it("finds no private song of somebody else", async () => {
  vi.mocked(getCloudSong).mockResolvedValue(null)
  expect(await load()).toBeNull()
})
