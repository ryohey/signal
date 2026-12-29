// Fails when a file of the build has no route. signalmidi.app would answer 404
// for it, although it works on workers.dev and in previews.
import { readdirSync } from "node:fs"
import { hasRoute } from "./wranglerRoutes.mts"

const missing = readdirSync(new URL("../../dist", import.meta.url), {
  recursive: true,
  withFileTypes: true,
})
  .filter((entry) => entry.isFile())
  .map(({ parentPath, name }) => `${parentPath}/${name}`)
  .map((file) => file.slice(file.lastIndexOf("/dist/") + "/dist".length))
  // Settings, which are not served
  .filter((path) => path !== "/_headers" && path !== "/_redirects")
  .filter((path) => !hasRoute(path))

if (missing.length > 0) {
  console.error(
    `These files need a route in hosting/wrangler.jsonc:\n${missing.join("\n")}`,
  )
  process.exit(1)
}
