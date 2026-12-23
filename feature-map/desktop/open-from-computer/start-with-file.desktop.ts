import assert from "node:assert/strict"
import { defineDesktopScript } from "@signal-app/feature-replay"

export default defineDesktopScript({
  // macOS hands over the file in another way
  platforms: ["windows", "linux"],
  run: async ({ writeSong, countNotes, start }) => {
    const song = writeSong("two-tracks", "song.mid")
    const app = await start({ file: song })
    await app.waitForTitle("song.mid - signal")
    await app.drawNote()
    await app.choose("File", "Save")
    await app.waitForTitle("song.mid - signal")
    assert.deepEqual(countNotes(song), [0, 4, 1])
  },
})
