import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { defineDesktopScript } from "@signal-app/feature-replay"

export default defineDesktopScript({
  run: async ({ folder, start }) => {
    const sounds = path.join(folder, "sound fonts")
    fs.mkdirSync(sounds)
    for (const name of ["drums.sf2", "UPPER.SF2", "readme.txt"]) {
      fs.writeFileSync(path.join(sounds, name), "")
    }
    const app = await start()
    await app.openNext(sounds)
    await app.choose("File", "Settings")
    const dialog = app.page.getByRole("dialog")
    await dialog.getByText("SoundFont", { exact: true }).first().click()
    await dialog.getByText("Add", { exact: true }).click()
    await dialog.getByText("drums.sf2").waitFor()
    const text = await dialog.innerText()
    assert(!text.includes("UPPER.SF2"))
    assert(!text.includes("readme.txt"))
  },
})
