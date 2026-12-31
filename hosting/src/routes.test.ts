import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { hasRoute } from "../scripts/wranglerRoutes.mts"
import { isBackendPath } from "./routes"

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

describe("routes of wrangler.jsonc", () => {
  const redirects = readFileSync(
    new URL("../public/_redirects", import.meta.url),
    "utf8",
  )
  const pages = redirects
    .split("\n")
    .filter((line) => line.startsWith("/"))
    .map((line) => line.split(" ")[0] ?? "")

  it.each(pages)("has the page %s", (path) => {
    expect(hasRoute(path)).toBe(true)
  })

  it.each([
    "/mcp",
    "/oauth/token",
    "/.well-known/oauth-protected-resource",
    "/.well-known/oauth-protected-resource/mcp",
    "/.well-known/oauth-authorization-server",
  ])("forwards %s to the backend", (path) => {
    expect(isBackendPath(path)).toBe(true)
    expect(hasRoute(path)).toBe(true)
  })

  it.each(["/", "/ja", "/home", "/songs/a", "/embed/a", "/robots.txt"])(
    "leaves %s to the other Workers",
    (path) => {
      expect(hasRoute(path)).toBe(false)
    },
  )
})
