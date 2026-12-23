import assert from "node:assert/strict"
import { setTimeout as sleep } from "node:timers/promises"
import { defineDesktopScript } from "@signal-app/feature-replay"

export default defineDesktopScript({
  platforms: ["mac"],
  run: async ({ writeSong, start, openFromSystem }) => {
    const app = await start()
    await app.closeWindow()
    await app.waitForNoWindow()
    openFromSystem(writeSong("two-tracks", "song.mid"))
    // the file is lost, and no window opens
    await sleep(5000)
    assert(!(await app.titles()).includes("song.mid - signal"))
  },
})
