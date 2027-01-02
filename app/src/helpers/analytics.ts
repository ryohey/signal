// The same as on the other pages of signalmidi.app
const MEASUREMENT_ID = "G-C4N96XS293"

declare global {
  interface Window {
    dataLayer?: unknown[]
  }
}

/** Counts visits with Google Analytics. Not in the desktop app or previews. */
export const startAnalytics = () => {
  const { hostname, origin, pathname } = window.location
  if (hostname !== "signalmidi.app") {
    return
  }

  window.dataLayer ??= []
  const { dataLayer } = window
  // gtag.js only reads arguments objects, not arrays
  function gtag(..._args: unknown[]) {
    // biome-ignore lint/complexity/noArguments: See above
    dataLayer.push(arguments)
  }
  gtag("js", new Date())
  gtag("config", MEASUREMENT_ID, {
    // By default every event has the title and the address of the page, which
    // contain the name and the ID of the song
    page_title: "signal editor",
    page_location: origin + pathname,
  })

  const script = document.createElement("script")
  script.async = true
  script.src = `https://www.googletagmanager.com/gtag/js?id=${MEASUREMENT_ID}`
  document.head.append(script)
}
