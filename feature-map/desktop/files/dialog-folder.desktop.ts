import assert from "node:assert/strict"
import { defineDesktopScript, waitUntil } from "@signal-app/feature-replay"

export default defineDesktopScript({
  run: async ({ folder, writeSong, start }) => {
    const song = writeSong("two-tracks", "first.mid")
    const app = await start()
    await app.openNext(song)
    await app.choose("File", "Open")
    await app.waitForTitle("first.mid - signal")
    await app.choose("File", "Save As")
    await waitUntil(
      "both dialogs",
      async () => (await app.dialogFolders()).length === 2,
    )
    assert.deepEqual(await app.dialogFolders(), [null, folder])
    await app.kill()

    const next = await start()
    await next.choose("File", "Open")
    await waitUntil(
      "the dialog",
      async () => (await next.dialogFolders()).length === 1,
    )
    assert.deepEqual(await next.dialogFolders(), [folder])
  },
})
