const LANDING = "https://signalmidi.vercel.app"
const COMMUNITY = "https://signal-community-gamma.vercel.app"
const BACKEND = "https://us-central1-signal-9546d.cloudfunctions.net/api"

// Which site has a path. "/*" at the end also matches the path without it.
const ROUTES: readonly (readonly [string, string])[] = [
  ["/", LANDING],
  ["/en/*", LANDING],
  ["/fr/*", LANDING],
  ["/ja/*", LANDING],
  ["/zh-hans/*", LANDING],
  ["/zh-hant/*", LANDING],
  ["/sitemap-landing.xml", LANDING],
  ["/privacy", LANDING],
  ["/terms", LANDING],
  ["/ai", LANDING],
  ["/support", LANDING],
  ["/_next/*", LANDING],

  ["/robots.txt", COMMUNITY],
  ["/community-sitemap.xml", COMMUNITY],
  ["/profile", COMMUNITY],
  ["/home", COMMUNITY],
  ["/users/*", COMMUNITY],
  ["/songs/*", COMMUNITY],
  ["/reports", COMMUNITY],
  ["/embed/*", COMMUNITY],
  ["/community-assets/*", COMMUNITY],

  ["/mcp", BACKEND],
  ["/oauth/token", BACKEND],
  ["/.well-known/oauth-protected-resource/*", BACKEND],
  ["/.well-known/oauth-authorization-server", BACKEND],
]

const matches = (pattern: string, path: string) => {
  if (!pattern.endsWith("/*")) {
    return path === pattern
  }
  const parent = pattern.slice(0, -2)
  return path === parent || path.startsWith(`${parent}/`)
}

/** The address that answers for a URL of signalmidi.app, null if none does */
export const findDestination = (url: URL): string | null => {
  const route = ROUTES.find(([pattern]) => matches(pattern, url.pathname))
  return route === undefined ? null : route[1] + url.pathname + url.search
}
