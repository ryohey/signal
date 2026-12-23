import assert from "node:assert/strict"
import path from "node:path"
import { defineDesktopScript } from "@signal-app/feature-replay"

export default defineDesktopScript({
  run: async ({ folder, writeSong, countNotes, start }) => {
    const song = writeSong("two-tracks", "song.mid")
    const app = await start()
    await app.openNext(song)
    await app.press("Mod+O")
    await app.waitForTitle("song.mid - signal")

    // after a click the page takes the keys before the menu bar does
    await app.drawNote()
    await app.press("Mod+S")
    await app.waitForTitle("song.mid - signal")
    assert.deepEqual(countNotes(song), [0, 4, 1])

    const copy = path.join(folder, "copy.mid")
    await app.saveNext(copy)
    await app.press("Mod+Shift+S")
    await app.waitForTitle("copy.mid - signal")
    assert.deepEqual(countNotes(copy), [0, 4, 1])

    await app.openNext(writeSong("one-track", "other.mid"))
    await app.press("Mod+O")
    await app.waitForTitle("other.mid - signal")
    assert.deepEqual(app.warnings, [])
  },
})
