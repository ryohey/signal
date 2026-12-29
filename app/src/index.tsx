import * as Sentry from "@sentry/browser"
import { createRoot } from "react-dom/client"
import { App } from "./components/App/App"

Sentry.init({
  dsn: process.env["SENTRY_DSN"],
  environment: process.env["VERCEL_ENV"],
  // The name of the release that deploy.yml creates
  release: process.env["VERCEL_GIT_COMMIT_SHA"],
  integrations: [Sentry.browserTracingIntegration()],
  // Every visit would be more than the plans of Sentry include
  tracesSampleRate: 0.01,
  // Do not send personal data. These are on by default.
  dataCollection: { userInfo: false, cookies: false, httpBodies: [] },
  // The page itself has no scripts of the app, only those that browsers and
  // extensions inject
  denyUrls: [/\/edit(\.html)?$/],
})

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

if ("serviceWorker" in navigator && process.env["NODE_ENV"] === "production") {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("/service-worker.js", { scope: "/edit" })
      .then((registration) => {
        console.log("SW registered: ", registration)
      })
      .catch((registrationError) => {
        console.log("SW registration failed: ", registrationError)
      })
  })
}
