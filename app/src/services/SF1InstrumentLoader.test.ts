import { emptySong, type Patch, SongStore } from "@signal-app/core"
import type { InstrumentKey } from "@signal-app/player"
import { SF1NotFoundError } from "@signal-app/sf1"
import { describe, expect, it, vi } from "vitest"
import { SF1InstrumentLoader, type SF1LoadFailure } from "./SF1InstrumentLoader"

const patch = (digit: string): Patch => ({
  programNumber: 46,
  bankMSB: 0,
  bankLSB: 0,
  sf1: { sha256: digit.repeat(64), title: digit },
})

const songWith = (digit: string) => {
  const song = emptySong()
  song.tracks[1].setPatchAt(0, patch(digit))
  return song
}

// The registry has every instrument, except the ones named in the arguments
const setup = ({ unknown = "", broken = "" } = {}) => {
  vi.spyOn(console, "warn").mockImplementation(() => {})
  const songStore = new SongStore()
  let loaded: string[] = []
  const nameOf = ({ sha256, isDrum }: InstrumentKey) =>
    sha256[0] + (isDrum ? " drum" : "")
  const getFile = vi.fn(async ({ sha256 }: { sha256: string }) => {
    if (sha256[0] === unknown) {
      throw new SF1NotFoundError(sha256)
    }
    if (sha256[0] === broken) {
      throw new Error("offline")
    }
    return new ArrayBuffer(0)
  })
  const synth = {
    hasInstrument: (key: InstrumentKey) => loaded.includes(nameOf(key)),
    loadInstrument: async (key: InstrumentKey) => {
      loaded.push(nameOf(key))
    },
    removeInstrumentsExcept: async (keys: readonly InstrumentKey[]) => {
      loaded = loaded.filter((name) => keys.map(nameOf).includes(name))
    },
  }
  const player = { restoreState: vi.fn() }
  const loader = new SF1InstrumentLoader(
    songStore,
    { get: getFile },
    synth,
    player,
  )
  const failures: (readonly SF1LoadFailure[])[] = []
  loader.onFailed.subscribe((f) => failures.push(f))
  loader.start()
  return {
    songStore,
    loader,
    player,
    failures,
    getFile,
    getLoaded: () => loaded,
  }
}

describe("SF1InstrumentLoader", () => {
  it("loads the instruments of an opened song", async () => {
    const { songStore, loader, player, getLoaded, getFile } = setup()
    songStore.load(songWith("a"))
    await loader.whenLoaded()
    expect(getLoaded()).toEqual(["a"])
    expect(getFile).toHaveBeenCalledTimes(1)
    expect(player.restoreState).toHaveBeenCalledTimes(1)

    songStore.load(songWith("b"))
    await loader.whenLoaded()
    expect(getLoaded()).toEqual(["b"])
  })

  it("loads an instrument that is added, or used for drums", async () => {
    const { songStore, loader, getLoaded } = setup()
    const track = songStore.song.tracks[1]
    track.setPatchAt(0, patch("a"))
    await loader.whenLoaded()
    expect(getLoaded()).toEqual(["a"])

    track.channel = 9
    await loader.whenLoaded()
    expect(getLoaded()).toEqual(["a", "a drum"])
  })

  it("reports what is missing, once for each time a song is opened", async () => {
    const { songStore, loader, player, failures, getFile } = setup({
      unknown: "a",
    })
    songStore.load(songWith("a"))
    await loader.whenLoaded()
    songStore.song.tracks[1].setName("changed")
    await loader.whenLoaded()
    expect(failures).toEqual([
      [{ reference: patch("a").sf1, isNotFound: true }],
    ])
    expect(player.restoreState).not.toHaveBeenCalled()

    songStore.load(songWith("a"))
    await loader.whenLoaded()
    expect(getFile).toHaveBeenCalledTimes(2)
    expect(failures).toHaveLength(2)
  })

  it("tells a failed download from an unknown instrument", async () => {
    const { songStore, loader, failures } = setup({ broken: "a" })
    songStore.load(songWith("a"))
    await loader.whenLoaded()
    expect(failures).toMatchObject([[{ isNotFound: false }]])
  })

  it("does not report instruments of a song that was closed", async () => {
    const { songStore, loader, failures } = setup({ unknown: "a" })
    songStore.load(songWith("a"))
    songStore.load(emptySong())
    await loader.whenLoaded()
    expect(failures).toEqual([])
  })

  it("tries again on request", async () => {
    const { songStore, loader, failures, getFile } = setup({ broken: "a" })
    songStore.load(songWith("a"))
    await loader.whenLoaded()
    loader.retry()
    await loader.whenLoaded()
    expect(getFile).toHaveBeenCalledTimes(2)
    expect(failures).toHaveLength(2)
  })
})
