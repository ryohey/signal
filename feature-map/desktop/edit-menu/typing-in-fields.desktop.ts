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
    await app.press("X")
    assert.equal(await name.inputValue(), "x")
    assert.deepEqual(await app.titles(), ["song.mid - signal"])

    // quantizes the notes behind the dialog
    await app.press("Q")
    assert.equal(await name.inputValue(), "xq")
    await app.waitForTitle("song.mid * - signal")

    // opens another dialog on top
    await app.press("T")
    assert.equal(await name.inputValue(), "xqt")
    await app.page.getByText("Transpose", { exact: true }).waitFor()
  },
})
