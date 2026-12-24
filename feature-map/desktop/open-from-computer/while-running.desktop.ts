import assert from "node:assert/strict"
import { defineDesktopScript } from "@signal-app/feature-replay"

export default defineDesktopScript({
  platforms: ["mac"],
  run: async ({ writeSong, start, openFromSystem }) => {
    const app = await start()
    openFromSystem(writeSong("two-tracks", "first.mid"))
    await app.waitForTitle("first.mid - signal")

    await app.drawNote()
    openFromSystem(writeSong("one-track", "second.mid"))
    await app.waitForTitle("second.mid - signal")
    assert.deepEqual(app.warnings, [
      "Your edits have not been saved. Are you sure you want to continue?",
    ])
  },
})
