import assert from "node:assert/strict"
import { setTimeout as sleep } from "node:timers/promises"
import { defineDesktopScript } from "@signal-app/feature-replay"

export default defineDesktopScript({
  platforms: ["windows", "linux"],
  run: async ({ writeSong, start }) => {
    const first = await start({ file: writeSong("two-tracks", "first.mid") })
    await first.waitForTitle("first.mid - signal")

    // a second app, whose window never gets past loading
    const second = await start({
      file: writeSong("one-track", "second.mid"),
      waitUntilLoaded: false,
    })
    assert.notEqual(first.pid, second.pid)
    await second.page.getByText("Initializing").waitFor({ timeout: 60_000 })
    await sleep(15_000)
    assert(await second.page.getByText("Initializing").isVisible())
    assert.deepEqual(await second.titles(), ["New song - signal"])
    assert.deepEqual(await first.titles(), ["first.mid - signal"])
  },
})
