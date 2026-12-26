import assert from "node:assert/strict"
import { defineDesktopScript } from "@signal-app/feature-replay"

export default defineDesktopScript({
  run: async ({ writeSong, countNotes, start }) => {
    const song = writeSong("two-tracks", "dropped.mid")
    const app = await start()
    await app.drop(song)
    await app.waitForTitle("dropped.mid - signal")

    await app.drawNote()
    await app.waitForTitle("dropped.mid * - signal")
    await app.choose("File", "Save")
    await app.waitForTitle("dropped.mid - signal")
    assert.deepEqual(countNotes(song), [0, 4, 1])
  },
})
