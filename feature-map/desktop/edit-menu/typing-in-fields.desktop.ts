import assert from "node:assert/strict"
import { defineDesktopScript } from "@signal-app/feature-replay"

export default defineDesktopScript({
  run: async ({ writeSong, start }) => {
    const app = await start()
    await app.openNext(writeSong("off-grid", "song.mid"))
    await app.choose("File", "Open")
    await app.waitForTitle("song.mid - signal")
    await app.choose("Edit", "Select All")

    // the name of a track
    await app.page.getByText("CH 1", { exact: true }).click()
    const name = app.page.locator('[role="dialog"] input').first()
    await name.fill("")
    await name.focus()
    await app.press("T", "Q")
    assert.equal(await name.inputValue(), "tq")
    assert.equal(
      await app.page.getByText("Transpose", { exact: true }).count(),
      0,
    )

    // the text, not the notes behind the dialog
    await app.press("Mod+A", "Mod+X")
    assert.equal(await name.inputValue(), "")
    await app.press("Mod+V", "Mod+V")
    assert.equal(await name.inputValue(), "tqtq")
    await app.press("Mod+Z")
    assert.equal(await name.inputValue(), "tq")
    await app.press("Mod+A", "Delete")
    assert.equal(await name.inputValue(), "")
    assert.deepEqual(await app.titles(), ["song.mid - signal"])
  },
})
