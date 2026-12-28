import { createReadStream, readdirSync, readFileSync } from "node:fs"
import path from "node:path"
import type { Plugin } from "vite"

const dir = path.join(import.meta.dirname, "../electron/assets/soundfonts")
const { version } = JSON.parse(
  readFileSync(path.join(dir, "package.json"), "utf8"),
)
const base = `assets/soundfonts/${version}`

/**
 * Puts the SoundFonts of the desktop app into the web app, at the last of the
 * addresses in getFactorySoundFontUrls.
 */
export const factorySoundFonts = (): Plugin => {
  const fileNames = readdirSync(dir).filter((name) => name.endsWith(".sf2"))
  return {
    name: "factory-soundfonts",
    generateBundle() {
      for (const name of fileNames) {
        this.emitFile({
          type: "asset",
          fileName: `${base}/${name}`,
          source: readFileSync(path.join(dir, name)),
        })
      }
    },
    configureServer(server) {
      for (const name of fileNames) {
        server.middlewares.use(`/${base}/${name}`, (_req, res) => {
          createReadStream(path.join(dir, name)).pipe(res)
        })
      }
    },
  }
}
