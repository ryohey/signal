import { defineDesktopScript, waitUntil } from "@signal-app/feature-replay"

export default defineDesktopScript({
  run: async ({ start }) => {
    const app = await start()
    await waitUntil(
      "the window to appear",
      async () => (await app.windows())[0].isVisible,
      3,
    )
  },
})
