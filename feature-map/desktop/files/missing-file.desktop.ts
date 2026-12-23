import assert from "node:assert/strict"
import { defineDesktopScript, waitUntil } from "@signal-app/feature-replay"

export default defineDesktopScript({
  run: async ({ folder, start }) => {
    const app = await start()
    await app.openNext(`${folder}/gone.mid`)
    await app.choose("File", "Open")
    await waitUntil("a warning", () => app.warnings.length > 0)
    assert.match(app.warnings[0], /showOpenDialog.*ENOENT.*gone\.mid/)
    assert.deepEqual(await app.titles(), ["New song - signal"])
  },
})
