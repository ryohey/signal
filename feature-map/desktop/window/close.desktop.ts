import assert from "node:assert/strict"
import { defineDesktopScript } from "@signal-app/feature-replay"

export default defineDesktopScript({
  run: async ({ platform, start }) => {
    const app = await start()
    await app.drawNote()
    await app.answerNext("Cancel", "Close")
    await app.closeWindow()
    const question = await app.waitForQuestion()
    assert.match(question, /not been saved.*\[Close, Cancel\]/)
    assert.deepEqual(await app.titles(), ["New song * - signal"])

    await app.closeWindow()
    if (platform === "mac") {
      await app.waitForNoWindow()
      assert(app.isRunning())
    } else {
      await app.waitForEnd()
    }
  },
})
