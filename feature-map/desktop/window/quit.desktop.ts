import assert from "node:assert/strict"
import { setTimeout as sleep } from "node:timers/promises"
import {
  defineDesktopScript,
  isRunning,
  waitUntil,
} from "@signal-app/feature-replay"

export default defineDesktopScript({
  run: async ({ platform, start }) => {
    const app = await start()
    await app.drawNote()
    await app.answerNext("Cancel", "Close")
    await app.quit()
    await waitUntil(
      "the question",
      async () => (await app.standIns()).questions.length === 1,
    )
    assert.deepEqual(await app.titles(), ["New song * - signal"])

    await app.quit()
    if (platform === "mac") {
      // only the window is gone
      await app.waitForNoWindow()
      await sleep(2000)
      assert(isRunning(app.pid))
      await app.quit()
    }
    await waitUntil("the app to end", () => !isRunning(app.pid))
  },
})
