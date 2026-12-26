import { sha256Hex } from "@signal-app/sf1"
import { beforeEach, describe, expect, it, vi } from "vitest"
import { SF1InstrumentFiles } from "./SF1InstrumentFiles"

const data = new Uint8Array([1, 2, 3]).buffer
const sha256 = await sha256Hex(data)

const getInstrumentFile = vi.fn()
const cache = { read: vi.fn(), save: vi.fn() }
const files = new SF1InstrumentFiles({ getInstrumentFile }, cache)
const reference = { sha256, title: "Harp", font: "Fluid R3" }

beforeEach(() => {
  vi.resetAllMocks()
  vi.spyOn(console, "warn").mockImplementation(() => {})
  getInstrumentFile.mockResolvedValue(data)
  cache.read.mockResolvedValue(null)
})

describe("SF1InstrumentFiles", () => {
  it("keeps what it downloads", async () => {
    expect(await files.get(reference)).toBe(data)
    expect(cache.save).toHaveBeenCalledExactlyOnceWith(
      { sha256, name: "Harp", font: "Fluid R3" },
      data,
    )
  })

  it("does not download what is in the cache", async () => {
    cache.read.mockResolvedValue(data)
    expect(await files.get(reference)).toBe(data)
    expect(getInstrumentFile).not.toHaveBeenCalled()
  })

  it("downloads again what has changed in the cache", async () => {
    cache.read.mockResolvedValue(new ArrayBuffer(3))
    expect(await files.get(reference)).toBe(data)
    expect(cache.save).toHaveBeenCalledOnce()
  })

  it("works without a cache", async () => {
    cache.read.mockRejectedValue(new Error())
    cache.save.mockRejectedValue(new Error())
    expect(await files.get(reference)).toBe(data)
  })
})
