export const BACKEND = "https://us-central1-signal-9546d.cloudfunctions.net/api"

// The paths that signal-backend answers. "/*" at the end also matches the path
// without it.
const BACKEND_PATHS = [
  "/mcp",
  "/oauth/token",
  "/.well-known/oauth-protected-resource/*",
  "/.well-known/oauth-authorization-server",
]

const matches = (pattern: string, path: string) => {
  if (!pattern.endsWith("/*")) {
    return path === pattern
  }
  const parent = pattern.slice(0, -2)
  return path === parent || path.startsWith(`${parent}/`)
}

export const isBackendPath = (path: string) =>
  BACKEND_PATHS.some((pattern) => matches(pattern, path))
