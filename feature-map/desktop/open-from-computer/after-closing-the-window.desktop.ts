import { defineDesktopScript } from "@signal-app/feature-replay"

export default defineDesktopScript({
  platforms: ["mac"],
  run: async ({ writeSong, start, openFromSystem }) => {
    const app = await start()
    await app.closeWindow()
    await app.waitForNoWindow()
    openFromSystem(writeSong("two-tracks", "song.mid"))
    await app.waitForTitle("song.mid - signal")
  },
})
