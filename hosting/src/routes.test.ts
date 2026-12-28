import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import vercel from "../../vercel.json"
import { findDestination } from "./routes"

const find = (path: string) =>
  findDestination(new URL(path, "https://signalmidi.app"))

describe("findDestination", () => {
  it("keeps the path and the query", () => {
    expect(find("/songs/abc/card.png?v=2")).toBe(
      "https://signal-community-gamma.vercel.app/songs/abc/card.png?v=2",
    )
    expect(find("/oauth/token")).toBe(
      "https://us-central1-signal-9546d.cloudfunctions.net/api/oauth/token",
    )
  })

  it("does not match paths that only begin alike", () => {
    expect(find("/january")).toBeNull()
    expect(find("/homepage")).toBeNull()
    expect(find("/privacy/x")).toBeNull()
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
      return
    }
    for (const rest of ["", "a", "a/b.js"]) {
      const fill = (text: string) =>
        text
          .replace(/:lang(\(.*\))?/, "ja")
          .replace(/\/:path\*/, rest === "" ? "" : `/${rest}`)
      expect(find(fill(source))).toBe(fill(destination))
    }
  })
})
