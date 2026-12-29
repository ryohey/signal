import { fileURLToPath } from "node:url"
import { unstable_readConfig } from "wrangler"

const HOST = "signalmidi.app"

const { routes = [] } = unstable_readConfig({
  config: fileURLToPath(new URL("../wrangler.jsonc", import.meta.url)),
})

const PREFIXES = routes
  .map((route) => (typeof route === "string" ? route : route.pattern))
  // Without "*" at the end, a route does not match queries
  .filter((pattern) => pattern.endsWith("*"))
  .map((pattern) => pattern.slice(0, -1))

/** Whether a route of wrangler.jsonc has a path, also with a query */
export const hasRoute = (path: string) =>
  PREFIXES.some((prefix) => (HOST + path).startsWith(prefix))
