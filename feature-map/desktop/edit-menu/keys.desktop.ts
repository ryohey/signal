import assert from "node:assert/strict"
import { setTimeout as sleep } from "node:timers/promises"
import { defineDesktopScript } from "@signal-app/feature-replay"

export default defineDesktopScript({
  run: async ({ writeSong, countNotes, start }) => {
    const song = writeSong("two-tracks", "song.mid")
    const app = await start()
    await app.openNext(song)
    await app.choose("File", "Open")
    await app.waitForTitle("song.mid - signal")
    const expectNotes = async (count: number, ...keys: string[]) => {
      await app.press(...keys)
      await app.choose("File", "Save")
      await sleep(500)
      assert.equal(countNotes(song)[1], count, keys.join(", "))
    }

    await app.drawNote()
    await expectNotes(4)
    await expectNotes(3, "Mod+Z")
    await expectNotes(4, "Mod+Y")
    await expectNotes(8, "Mod+A", "Mod+C", "Mod+V")
    await expectNotes(4, "Mod+Z")
    await expectNotes(8, "Mod+A", "Mod+D")
    await expectNotes(4, "Mod+Z")
    await expectNotes(0, "Mod+A", "Delete")

    await app.press("T")
    await app.page.getByText("Transpose", { exact: true }).waitFor()
  },
})
