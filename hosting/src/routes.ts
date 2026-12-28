/** The sites that are not on Cloudflare */
export const EXTERNAL_SITES = {
  community: "https://signal-community-gamma.vercel.app",
  backend: "https://us-central1-signal-9546d.cloudfunctions.net/api",
}

export type Site = "landing" | keyof typeof EXTERNAL_SITES

// Which site has a path. "/*" at the end also matches the path without it.
const ROUTES: readonly (readonly [string, Site])[] = [
  ["/", "landing"],
  ["/en/*", "landing"],
  ["/fr/*", "landing"],
  ["/ja/*", "landing"],
  ["/zh-hans/*", "landing"],
  ["/zh-hant/*", "landing"],
  ["/sitemap-landing.xml", "landing"],
  ["/privacy", "landing"],
  ["/terms", "landing"],
  ["/ai", "landing"],
  ["/support", "landing"],
  ["/_next/*", "landing"],

  ["/robots.txt", "community"],
  ["/community-sitemap.xml", "community"],
  ["/profile", "community"],
  ["/home", "community"],
  ["/users/*", "community"],
  ["/songs/*", "community"],
  ["/reports", "community"],
  ["/embed/*", "community"],
  ["/community-assets/*", "community"],

  ["/mcp", "backend"],
  ["/oauth/token", "backend"],
  ["/.well-known/oauth-protected-resource/*", "backend"],
  ["/.well-known/oauth-authorization-server", "backend"],
]

const matches = (pattern: string, path: string) => {
  if (!pattern.endsWith("/*")) {
    return path === pattern
  }
  const parent = pattern.slice(0, -2)
  return path === parent || path.startsWith(`${parent}/`)
}

/** The site that answers for a path of signalmidi.app, null if none does */
export const findSite = (path: string): Site | null =>
  ROUTES.find(([pattern]) => matches(pattern, path))?.[1] ?? null

/** The links to languages before each language had an address of its own */
const OLD_LANGUAGE_LINKS: ReadonlyMap<string | null, string> = new Map([
  ["fr", "/fr"],
  ["ja", "/ja"],
  ["zh", "/zh-hans"],
  ["zh-Hans", "/zh-hans"],
  ["zh-Hant", "/zh-hant"],
])

/** Where an old link like /?lang=ja goes now, null for all other addresses */
export const findNewAddress = (url: URL): string | null => {
  const path = OLD_LANGUAGE_LINKS.get(url.searchParams.get("lang"))
  if (url.pathname !== "/" || path === undefined) {
    return null
  }
  const address = new URL(url)
  address.pathname = path
  address.searchParams.delete("lang")
  return address.href
}
