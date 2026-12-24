import assert from "node:assert/strict"
import { defineDesktopScript } from "@signal-app/feature-replay"

export default defineDesktopScript({
  run: async ({ start }) => {
    const app = await start()
    await app.drawNote()
    await app.answerNext("Cancel", "Close")
    await app.quit()
    await app.waitForQuestion()
    assert.deepEqual(await app.titles(), ["New song * - signal"])

    await app.quit()
    await app.waitForEnd()
  },
})
