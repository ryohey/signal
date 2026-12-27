import { emptySong, songToMidi } from "@signal-app/core"
import { expect, it } from "vitest"
import { songFromArrayBuffer, songFromFile } from "./songFromFile"

it("uses the browser filename when MIDI has no title", async () => {
  const bytes = songToMidi(emptySong())
  const song = await songFromFile(
    new File([new Uint8Array(bytes)], "demo.v1.mid"),
  )
  expect(song.name).toBe("demo.v1")
  expect(song.isSaved).toBe(true)
})

it("derives the title from and records the desktop path", () => {
  const original = emptySong()
  const song = songFromArrayBuffer(
    songToMidi(original).buffer as ArrayBuffer,
    "/songs/demo.mid",
  )
  expect(song.name).toBe("demo")
  expect(song.filepath).toBe("/songs/demo.mid")
  expect(song.isSaved).toBe(true)
})
