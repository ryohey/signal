import assert from "node:assert/strict"
import { defineDesktopScript } from "@signal-app/feature-replay"

export default defineDesktopScript({
  run: async ({ platform, start }) => {
    const app = await start()
    const menu = await app.menu()
    const itemsOf = (name: string) =>
      menu
        .filter((item) => item.startsWith(`${name} > `))
        .map((item) => item.slice(name.length + 3))
    const mac = platform === "mac"

    assert.deepEqual(itemsOf("File"), [
      "New",
      "Open",
      "Save",
      "Save As",
      "Export > WAV",
      "Export > MP3",
      "Settings",
      { mac: "Close Window", windows: "Exit", linux: "Quit" }[platform],
    ])
    assert.deepEqual(itemsOf("Edit"), [
      "Undo",
      "Redo",
      "Cut",
      "Copy",
      "Paste",
      "Duplicate",
      "Delete",
      "Select All",
      "Select Next Note",
      "Select Previous Note",
      "Octave Up",
      "Octave Down",
      "Transpose",
      "Quantize",
      "Humanize",
      "Velocity",
    ])
    // only for development
    assert(!itemsOf("View").some((item) => /reload/i.test(item)))
    assert.equal(itemsOf("signal").includes("Settings"), mac)

    await app.choose("Help", "Support")
    assert.deepEqual(await app.openedLinks(), [
      "https://signalmidi.app/support",
    ])
  },
})
