import { describe, expect, it } from "vitest"
import { getDownloadName } from "./downloadSongAsMidi"

describe("getDownloadName", () => {
  const noFile = { fileHandle: null, filepath: "", name: "" }

  it("uses the name of the file", () => {
    const fileHandle = { name: "song.midi" } as FileSystemFileHandle
    expect(getDownloadName({ ...noFile, fileHandle, name: "title" })).toBe(
      "song.midi",
    )
    expect(getDownloadName({ ...noFile, filepath: "/music/song.mid" })).toBe(
      "song.mid",
    )
  })

  it("uses the title of the song without characters that files cannot have", () => {
    expect(getDownloadName({ ...noFile, name: " a/b: c? " })).toBe(
      "a_b_ c_.mid",
    )
  })

  it("falls back to a fixed name", () => {
    expect(getDownloadName(noFile)).toBe("no name.mid")
  })
})
