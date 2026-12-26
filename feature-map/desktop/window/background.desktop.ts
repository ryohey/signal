import assert from "node:assert/strict"
import { defineDesktopScript, waitUntil } from "@signal-app/feature-replay"

export default defineDesktopScript({
  run: async ({ start }) => {
    const app = await start()
    const background = async () => (await app.windows())[0].background
    assert.equal(await background(), "#25262D")
    await waitUntil(
      "the window to appear",
      async () => (await app.windows())[0].isVisible,
      3,
    )

    // the settings of the page, as the setting dialog leaves them
    await app.page.evaluate(() =>
      localStorage.setItem(
        "ThemeStore",
        JSON.stringify({ themeType: "light" }),
      ),
    )
    await app.page.reload()
    await waitUntil(
      "the window to take the color of the light theme",
      async () => (await background()) === "#FFFFFF",
    )
  },
})
