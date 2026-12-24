import assert from "node:assert/strict"
import path from "node:path"
import { setTimeout as sleep } from "node:timers/promises"
import { defineDesktopScript } from "@signal-app/feature-replay"

export default defineDesktopScript({
  run: async ({ folder, start }) => {
    const app = await start()
    await app.drawNote()
    // the app copies unsaved work every 10 seconds
    await sleep(12_000)
    await app.saveNext(path.join(folder, "song.mid"))
    await app.choose("File", "Save")
    await app.waitForTitle("song.mid - signal")
    await sleep(1000)
    await app.quit()
    await sleep(2000)
    await app.kill()

    const again = await start()
    await sleep(2000)
    assert.equal(
      await again.page.getByText("Restore Auto Saved Song").count(),
      0,
    )
  },
})
