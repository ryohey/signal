import assert from "node:assert/strict"
import path from "node:path"
import { defineDesktopScript } from "@signal-app/feature-replay"

export default defineDesktopScript({
  run: async ({ folder, writeSong, countNotes, start }) => {
    const song = writeSong("two-tracks", "日本語 song.mid")
    const app = await start()
    await app.openNext(song)
    await app.choose("File", "Open")
    await app.waitForTitle("日本語 song.mid - signal")

    await app.drawNote()
    await app.waitForTitle("日本語 song.mid * - signal")
    await app.choose("File", "Save")
    await app.waitForTitle("日本語 song.mid - signal")
    assert.deepEqual(countNotes(song), [0, 4, 1])

    const copy = path.join(folder, "copy.mid")
    await app.saveNext(copy)
    await app.choose("File", "Save As")
    await app.waitForTitle("copy.mid - signal")
    assert.deepEqual(countNotes(copy), [0, 4, 1])
  },
})
