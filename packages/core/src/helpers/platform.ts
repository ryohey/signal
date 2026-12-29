// Check if we are running in the desktop app. Looking at the user agent is not
// enough, because other Electron applications can open the web version.
// electron/src/preload.ts adds the API before the page loads.
export function isRunningInElectron() {
  return (
    navigator.userAgent.toLowerCase().includes(" electron/") &&
    "electronAPI" in globalThis
  )
}
