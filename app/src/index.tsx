import * as Sentry from "@sentry/browser"
import { isRunningInElectron } from "@signal-app/core"
import { createRoot } from "react-dom/client"
import { App } from "./components/App/App"
import { startAnalytics } from "./helpers/analytics"
import { watchUpdates } from "./helpers/webUpdate"

Sentry.init({
  dsn: process.env["SENTRY_DSN"],
  environment: process.env["DEPLOY_ENV"],
  // The name of the release that deploy.yml creates
  release: process.env["DEPLOY_COMMIT"],
  integrations: [Sentry.browserTracingIntegration()],
  // Every visit would be more than the plans of Sentry include
  tracesSampleRate: 0.01,
  // Do not send personal data. These are on by default.
  dataCollection: { userInfo: false, cookies: false, httpBodies: [] },
  // The page itself has no scripts of the app, only those that browsers and
  // extensions inject
  denyUrls: [/\/edit(\.html)?$/],
})

startAnalytics()

// Safari 16 and Firefox before 125
if (!("popover" in HTMLElement.prototype)) {
  void import("@oddbird/popover-polyfill")
}

const rootElement = document.querySelector("#root")

if (rootElement === null) {
  throw new Error("Root element '#root' was not found")
}

const root = createRoot(rootElement)
root.render(<App />)

if (
  !isRunningInElectron() &&
  "serviceWorker" in navigator &&
  process.env["NODE_ENV"] === "production"
) {
  void watchUpdates(navigator.serviceWorker).catch((error) =>
    console.warn("Service worker unavailable", error),
  )
}
