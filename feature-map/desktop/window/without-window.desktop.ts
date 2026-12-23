import assert from "node:assert/strict"
import { defineDesktopScript } from "@signal-app/feature-replay"

export default defineDesktopScript({
  platforms: ["mac"],
  run: async ({ start }) => {
    const app = await start()
    await app.press("Mod+W")
    await app.waitForNoWindow()
    await assert.rejects(app.choose("File", "New"), /Object has been destroyed/)
    assert.deepEqual(await app.titles(), [])

    // a click on the icon in the Dock
    await app.clickDockIcon()
    await app.waitForTitle("New song - signal")
  },
})
