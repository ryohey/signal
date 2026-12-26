import { beforeEach, describe, expect, it } from "vitest"
import {
  defaultSF1CDN,
  getSF1Mirrors,
  loadSF1CDN,
  normalizeCDNUrl,
  saveSF1CDN,
} from "./sf1Settings"

beforeEach(() => localStorage.clear())

describe("sf1Settings", () => {
  it.each([
    ["https://example.com/npm", "https://example.com/npm/"],
    [" http://localhost:8080/ ", "http://localhost:8080/"],
    ["example.com", null],
    ["ftp://example.com/", null],
    ["https://example.com/?a=b", null],
    ["", null],
  ])("normalizes %j", (text, url) => {
    expect(normalizeCDNUrl(text)).toBe(url)
  })

  it("tries the chosen public CDN first, and a custom one alone", () => {
    expect(getSF1Mirrors({ type: "unpkg" })).toEqual([
      "https://unpkg.com/",
      "https://cdn.jsdelivr.net/npm/",
    ])
    expect(getSF1Mirrors({ type: "custom", url: "https://a/" })).toEqual([
      "https://a/",
    ])
  })

  it("remembers the choice", () => {
    expect(loadSF1CDN()).toEqual(defaultSF1CDN)
    for (const cdn of [
      { type: "unpkg" },
      { type: "custom", url: "https://a/" },
    ] as const) {
      saveSF1CDN(cdn)
      expect(loadSF1CDN()).toEqual(cdn)
    }
  })

  it.each(["{", "null", '{"type":"toString"}', '{"type":"custom","url":"x"}'])(
    "ignores broken data: %s",
    (data) => {
      localStorage.setItem("SF1CDN", data)
      expect(loadSF1CDN()).toEqual(defaultSF1CDN)
    },
  )
})
