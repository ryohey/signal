import assert from "node:assert/strict"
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
    await app.closeWindow()
    await waitUntil(
      "the question",
      async () => (await app.standIns()).questions.length === 1,
    )
    assert.match(
      (await app.standIns()).questions[0],
      /not been saved.*\[Close, Cancel\]/,
    )
    assert.deepEqual(await app.titles(), ["New song * - signal"])

    await app.closeWindow()
    if (platform === "mac") {
      await app.waitForNoWindow()
      assert(isRunning(app.pid))
    } else {
      await waitUntil("the app to end", () => !isRunning(app.pid))
    }
  },
})
