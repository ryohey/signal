import { describe, expect, it } from "vitest"
import { getCloudSongId, getExternalMidiUrl, withCloudSongId } from "./songUrl"

describe("songUrl", () => {
  it("reads the parameters", () => {
    const href = "https://signalmidi.app/edit?song=abc"
    expect(getCloudSongId(href)).toBe("abc")
    expect(getExternalMidiUrl(href)).toBeNull()
    expect(getCloudSongId("https://signalmidi.app/edit?song=")).toBeNull()
  })

  it("sets, replaces and removes the song without touching other parameters", () => {
    const href = "https://signalmidi.app/edit?disableFileSystem=true"
    const first = withCloudSongId(href, "abc")
    expect(first).toBe(`${href}&song=abc`)
    expect(withCloudSongId(first, "def")).toBe(`${href}&song=def`)
    expect(withCloudSongId(first, null)).toBe(href)
  })

  it("replaces an external file with the cloud song it was saved as", () => {
    const href = "https://signalmidi.app/edit?open=https%3A%2F%2Fa.b%2Fc.mid"
    expect(getExternalMidiUrl(href)).toBe("https://a.b/c.mid")
    expect(withCloudSongId(href, "abc")).toBe(
      "https://signalmidi.app/edit?song=abc",
    )
    expect(getExternalMidiUrl(withCloudSongId(href, null))).toBe(
      "https://a.b/c.mid",
    )
  })
})
