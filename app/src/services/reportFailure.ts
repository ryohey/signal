import { captureException } from "@sentry/browser"

const reported = new Set<string>()

const report = (key: string, error: Error) => {
  // Sentry counts how many people have a problem. One report per page and
  // problem is enough for that, also while the backend is down for everyone.
  if (!reported.has(key)) {
    reported.add(key)
    captureException(error, { fingerprint: ["api", key] })
  }
}

/** Without 502, which means that a MIDI file of another site did not load */
const isFailure = (status: number) =>
  status === 429 || (status >= 500 && status !== 502)

/**
 * Tells Sentry when the backend does not answer a request, or fails. The app
 * shows the error to the person itself, so Sentry would not hear about it.
 */
export const reportFailure = async <T extends { status: number }>(
  request: Promise<T>,
): Promise<T> => {
  try {
    const res = await request
    if (isFailure(res.status)) {
      const { status } = res
      report(String(status), new Error(`The backend answered ${status}`))
    }
    return res
  } catch (cause) {
    // Google answers without CORS headers when all instances are busy (429), so
    // the browser only says that the request failed
    if (navigator.onLine) {
      report(
        "unreachable",
        new Error("The backend could not be reached", { cause }),
      )
    }
    throw cause
  }
}
