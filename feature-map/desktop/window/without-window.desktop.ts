import assert from "node:assert/strict"
import { defineDesktopScript } from "@signal-app/feature-replay"

export default defineDesktopScript({
  platforms: ["mac"],
  run: async ({ writeSong, start }) => {
    const app = await start()
    const close = async () => {
      await app.closeWindow()
      await app.waitForNoWindow()
    }
    await app.press("Mod+W")
    await app.waitForNoWindow()
    await app.choose("File", "Save")
    await app.choose("Edit", "Undo")
    assert.deepEqual(await app.titles(), [])

    await app.choose("File", "New")
    await app.waitForTitle("New song - signal")
    await close()

    await app.openNext(writeSong("two-tracks", "song.mid"))
    await app.choose("File", "Open")
    await app.waitForTitle("song.mid - signal")
    await close()

    // a click on the icon in the Dock
    await app.clickDockIcon()
    await app.waitForTitle("New song - signal")
  },
})
