import assert from "node:assert/strict"
import { defineDesktopScript } from "@signal-app/feature-replay"

export default defineDesktopScript({
  run: async ({ writeSong, countNotes, start }) => {
    const song = writeSong("two-tracks", "song.mid")
    const app = await start()
    await app.openNext(song)
    await app.press("Mod+O")
    await app.waitForTitle("song.mid - signal")

    // after a click the page takes the key before the menu bar does, and
    // asks for a new file with the dialog of the web version
    await app.drawNote()
    await app.press("Mod+S")
    assert.deepEqual(await app.titles(), ["song.mid * - signal"])
    assert.deepEqual(countNotes(song), [0, 3, 1])
  },
})
