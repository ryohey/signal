import * as Sentry from "@sentry/browser"
import { createRoot } from "react-dom/client"
import { installTranslationResilience } from "translation-resilience"
import { App } from "./components/App/App"

Sentry.init({
  dsn: process.env["SENTRY_DSN"],
  environment: process.env["VERCEL_ENV"],
  integrations: [Sentry.browserTracingIntegration()],
  tracesSampleRate: 1.0,
})

// The page translation of browsers replaces the text nodes that React holds.
// Without this, React throws on the next change of such a text and the whole
// screen goes blank. It has to run before the first render.
installTranslationResilience()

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
