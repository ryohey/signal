import assert from "node:assert/strict"
import { defineDesktopScript } from "@signal-app/feature-replay"

export default defineDesktopScript({
  platforms: ["windows", "linux"],
  run: async ({ writeSong, start, startAgain }) => {
    const app = await start({ file: writeSong("two-tracks", "first.mid") })
    await app.waitForTitle("first.mid - signal")

    await startAgain()
    assert.deepEqual(await app.titles(), ["first.mid - signal"])

    await startAgain(writeSong("one-track", "second.mid"))
    await app.waitForTitle("second.mid - signal")
    assert.equal((await app.titles()).length, 1)

    // asks before dropping changes
    await app.drawNote()
    await startAgain(writeSong("two-tracks", "third.mid"))
    await app.waitForTitle("third.mid - signal")
    assert.equal(app.warnings.length, 1)
  },
})
