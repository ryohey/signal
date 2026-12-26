import { sf1Mirrors } from "@signal-app/sf1"

/** Where the files of the sf1 registry come from */
export type SF1CDN =
  { type: keyof typeof sf1Mirrors } | { type: "custom"; url: string }

export const defaultSF1CDN: SF1CDN = { type: "jsdelivr" }

const STORAGE_KEY = "SF1CDN"

const parseUrl = (text: string) => {
  try {
    return new URL(text)
  } catch {
    return null
  }
}

/** The address with a slash at the end, or null if it can't be one */
export const normalizeCDNUrl = (text: string): string | null => {
  const url = parseUrl(text.trim())
  if (
    url === null ||
    !["https:", "http:"].includes(url.protocol) ||
    url.search !== "" ||
    url.hash !== ""
  ) {
    return null
  }
  return url.href.endsWith("/") ? url.href : `${url.href}/`
}

/**
 * The addresses to try in order. The public ones have the same files and stand
 * in for each other. A custom one is used alone.
 */
export const getSF1Mirrors = (cdn: SF1CDN): string[] =>
  cdn.type === "custom"
    ? [cdn.url]
    : [...new Set([sf1Mirrors[cdn.type], ...Object.values<string>(sf1Mirrors)])]

export const loadSF1CDN = (): SF1CDN => {
  try {
    const { type, url } = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}")
    if (type === "custom") {
      const normalized = normalizeCDNUrl(String(url))
      return normalized === null ? defaultSF1CDN : { type, url: normalized }
    }
    return Object.hasOwn(sf1Mirrors, type) ? { type } : defaultSF1CDN
  } catch {
    return defaultSF1CDN
  }
}

export const saveSF1CDN = (cdn: SF1CDN) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cdn))
  } catch (e) {
    // It still applies until the app is closed
    console.warn("Failed to save the CDN of sf1", e)
  }
}
