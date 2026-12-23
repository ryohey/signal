import { setTimeout as sleep } from "node:timers/promises"
import {
  defineDesktopScript,
  isRunning,
  waitUntil,
} from "@signal-app/feature-replay"

export default defineDesktopScript({
  run: async ({ platform, start }) => {
    const app = await start()
    await app.choose("View", "Reload")
    await sleep(1000)
    await app.page.getByText("Piano Roll", { exact: true }).waitFor()
    await app.waitForTitle("New song - signal")

    // asks as if the window was closed, and then closes it
    await app.drawNote()
    await app.answerNext("Close")
    await app.choose("View", "Reload")
    if (platform === "mac") {
      await app.waitForNoWindow()
    } else {
      await waitUntil("the app to end", () => !isRunning(app.pid))
    }
  },
})
