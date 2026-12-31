import assert from "node:assert/strict"
import { defineDesktopScript, waitUntil } from "@signal-app/feature-replay"

export default defineDesktopScript({
  run: async ({ start }) => {
    const app = await start()
    await app.choose("File", "Settings")
    await app.page
      .getByRole("dialog")
      .getByRole("combobox")
      .first()
      .selectOption("ja")
    await waitUntil("the menu bar in Japanese", async () =>
      (await app.menu()).includes("ファイル > 開く"),
    )

    // every item, also the ones that Electron names by itself
    const left = (await app.menu()).filter(
      (item) =>
        !item.startsWith("signal > ") && !/^[^a-z]*(WAV|MP3)?$/i.test(item),
    )
    assert.deepEqual(left, [])

    // the items still work
    await app.choose("ヘルプ", "サポート")
    assert.deepEqual(await app.openedLinks(), [
      "https://signalmidi.app/support",
    ])

    await app.quit()
    await app.waitForEnd()
    const again = await start()
    assert((await again.menu()).includes("ファイル > 開く"))
  },
})
