import assert from "node:assert/strict"
import { setTimeout as sleep } from "node:timers/promises"
import { defineDesktopScript } from "@signal-app/feature-replay"

export default defineDesktopScript({
  run: async ({ start }) => {
    const bounds = { x: 60, y: 60, width: 820, height: 610 }
    const app = await start()
    await app.setBounds(bounds)
    await sleep(500)
    await app.closeWindow()
    await sleep(1000)
    await app.kill()

    const again = await start()
    assert.deepEqual((await again.windows())[0].bounds, bounds)
  },
})
