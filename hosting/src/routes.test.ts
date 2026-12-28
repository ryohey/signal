import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import vercel from "../../vercel.json"
import { EXTERNAL_SITES, findNewAddress, findSite } from "./routes"

describe("findSite", () => {
  it("does not match paths that only begin alike", () => {
    expect(findSite("/january")).toBeNull()
    expect(findSite("/homepage")).toBeNull()
    expect(findSite("/privacy/x")).toBeNull()
  })
})

describe("findNewAddress", () => {
  const find = (path: string) =>
    findNewAddress(new URL(path, "https://signalmidi.app"))

  it("replaces the language in the query and keeps the rest", () => {
    expect(find("/?lang=zh&utm_source=a")).toBe(
      "https://signalmidi.app/zh-hans?utm_source=a",
    )
  })

  it("leaves other addresses alone", () => {
    expect(find("/")).toBeNull()
    expect(find("/?lang=xx")).toBeNull()
    expect(find("/home?lang=ja")).toBeNull()
  })
})

const VERCEL_SITES = {
  ...EXTERNAL_SITES,
  landing: "https://signalmidi.vercel.app",
}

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
      const path = fill(source)
      const site = findSite(path)
      expect(site && VERCEL_SITES[site] + path).toBe(fill(destination))
    }
  })
})
