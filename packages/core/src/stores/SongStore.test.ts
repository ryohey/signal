import { describe, expect, it, vi } from "vitest"
import { emptySong } from "../entities"
import { SongStore } from "./SongStore"

describe("SongStore", () => {
  describe("subscribeSong", () => {
    it("notifies when the song is replaced", () => {
      const store = new SongStore()
      const listener = vi.fn()
      store.subscribeSong(listener)
      store.song = emptySong()
      expect(listener).toHaveBeenCalledTimes(1)
    })

    it("notifies when an attribute of the current song changes", () => {
      const store = new SongStore()
      const listener = vi.fn()
      store.subscribeSong(listener)
      store.song.name = "foo"
      expect(listener).toHaveBeenCalled()
    })

    it("follows the replaced song", () => {
      const store = new SongStore()
      const oldSong = store.song
      const listener = vi.fn()
      store.subscribeSong(listener)
      store.song = emptySong()
      listener.mockClear()

      oldSong.name = "old"
      expect(listener).not.toHaveBeenCalled()

      store.song.name = "new"
      expect(listener).toHaveBeenCalled()
    })

    it("stops notifying after unsubscribe", () => {
      const store = new SongStore()
      const listener = vi.fn()
      const unsubscribe = store.subscribeSong(listener)
      unsubscribe()
      store.song.name = "foo"
      store.song = emptySong()
      expect(listener).not.toHaveBeenCalled()
    })
  })

  describe("subscribeTracks", () => {
    it("notifies when the song is replaced or its track list changes", () => {
      const store = new SongStore()
      const listener = vi.fn()
      store.subscribeTracks(listener)

      store.song.name = "foo"
      expect(listener).not.toHaveBeenCalled()

      store.song.addNewTrack()
      expect(listener).toHaveBeenCalledTimes(1)

      store.song = emptySong()
      expect(listener).toHaveBeenCalledTimes(2)
    })
  })
})
