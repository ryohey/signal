import { createRoot } from "react-dom/client"
import { App } from "./App"
import { ConnectPage } from "./ConnectPage"

const rootElement = document.querySelector("#root")

if (rootElement === null) {
  throw new Error("Root element '#root' was not found")
}

// Another site could show this page in a frame and make people click "Allow"
// without seeing it. hosting/public/_headers forbids that too.
if (window.top === window.self) {
  createRoot(rootElement).render(
    <App>
      <ConnectPage />
    </App>,
  )
}
