export function basename(path: string) {
  // Windows separates folders with a backslash
  return path.split(/[\\/]/).pop()
}

// The name of the file that an address leads to, without its extension
export function getNameFromUrl(url: string) {
  const name = (basename(new URL(url).pathname) ?? "").replace(/\.[^.]+$/, "")
  try {
    return decodeURIComponent(name)
  } catch {
    // Not every address is encoded as UTF-8
    return name
  }
}
