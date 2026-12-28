/** The version in electron/assets/soundfonts/package.json */
const VERSION = "1.0.0"

// jsDelivr takes them from the history of this repository
const JSDELIVR_COMMITS = {
  "A320U.sf2": "4569a31",
  "A320U_drums.sf2": "6959f35",
}

/**
 * Where a browser gets a SoundFont that comes with the app, in the order to
 * try. Our own site is the last one, because the files are large.
 */
export const getFactorySoundFontUrls = (
  fileName: keyof typeof JSDELIVR_COMMITS,
): readonly string[] => [
  `https://cdn.jsdelivr.net/gh/ryohey/signal@${JSDELIVR_COMMITS[fileName]}/public/${fileName}`,
  `https://unpkg.com/@signal-app/soundfonts@${VERSION}/${fileName}`,
  `/assets/soundfonts/${VERSION}/${fileName}`,
]
