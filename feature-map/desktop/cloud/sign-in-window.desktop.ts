import assert from "node:assert/strict"
import { defineDesktopScript, waitUntil } from "@signal-app/feature-replay"

export default defineDesktopScript({
  run: async ({ start }) => {
    const app = await start()
    const isOpen = async () =>
      (await app.windows()).some(({ url }) =>
        url.startsWith("https://signalmidi.app/auth?"),
      )
    await app.page.getByText("Sign In", { exact: true }).click()
    await waitUntil("the window to open", isOpen)

    await app.closeWindow("/auth?")
    await waitUntil("the window to close", async () => !(await isOpen()))
    await app.page.getByText("Sign In", { exact: true }).waitFor()
    assert.deepEqual(app.warnings, [])
  },
})
