import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import vercel from "../../vercel.json"
import { hasRoute } from "../scripts/wranglerRoutes.mts"
import { BACKEND, isBackendPath } from "./routes"

it("serves the static changelog from the editor deployment", () => {
  expect(hasRoute("/app-changelog.json")).toBe(true)
  expect(isBackendPath("/app-changelog.json")).toBe(false)
})

describe("isBackendPath", () => {
  it("does not match paths that only begin alike", () => {
    expect(isBackendPath("/mcp/x")).toBe(false)
    expect(isBackendPath("/.well-known/oauth-protected-resources")).toBe(false)
  })
})

// While both hosts are in use, they have to agree
describe("vercel.json", () => {
  const redirects = readFileSync(
    new URL("../public/_redirects", import.meta.url),
    "utf8",
  )

  it.each(vercel.rewrites)("$source", ({ source, destination }) => {
    if (destination.startsWith("/")) {
      expect(redirects).toContain(`${source} ${destination} 200\n`)
      expect(hasRoute(source)).toBe(true)
      return
    }
    const isBackend = destination.startsWith(BACKEND)
    for (const rest of ["", "a", "a/b.js"]) {
      const path = source
        .replace(/:lang(\(.*\))?/, "ja")
        .replace(/\/:path\*/, rest === "" ? "" : `/${rest}`)
      expect(isBackendPath(path)).toBe(isBackend)
      // The other sites are Workers with routes of their own
      expect(hasRoute(path)).toBe(isBackend)
    }
  })
})
