import { Agent } from "node:http"
import path from "node:path"
import { defineConfig, mergeConfig, type UserConfig } from "vite"
import { factorySoundFonts } from "./factorySoundFonts.mts"
import { sharedConfig } from "./vite.shared.mts"

const agent = new Agent({ keepAlive: true })

const webConfig: UserConfig = {
  plugins: [
    factorySoundFonts(),
    {
      name: "rewrite-path",
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          // In production, / serves the static website and the editor is
          // at /edit. Redirect so that the URL printed by `vite` opens the
          // editor.
          if (req.url === "/" || req.url?.startsWith("/?")) {
            res.writeHead(302, { Location: `/edit${req.url.slice(1)}` })
            res.end()
            return
          }
          // These pages are in the signal-community repository. This is the
          // address of its dev server.
          if (/^\/(home|profile|reports|users\/|songs\/|embed\/)/.test(req.url ?? "")) {
            res.writeHead(302, {
              Location: `http://localhost:5173${req.url}`,
            })
            res.end()
            return
          }
          next()
        })
      },
    },
  ],
  build: {
    rolldownOptions: {
      input: {
        auth: path.resolve(import.meta.dirname, "auth.html"),
        connect: path.resolve(import.meta.dirname, "connect.html"),
      },
    },
    sourcemap: true,
  },
  resolve: { dedupe: ["react", "react-dom"] },
  server: {
    // Like hosting/src/routes.ts in production, but to the emulators of signal-backend
    proxy: Object.fromEntries(
      [
        "/mcp",
        "/oauth/token",
        "/.well-known/oauth-protected-resource",
        "/.well-known/oauth-authorization-server",
      ].map((path) => [
        path,
        {
          target: "http://127.0.0.1:5001",
          rewrite: (url: string) => `/signal-9546d/us-central1/api${url}`,
          // The functions emulator answers some requests with 400 when others
          // close their connection
          agent,
          headers: { connection: "keep-alive" },
        },
      ]),
    ),
  },
}

export default defineConfig(({ mode }) =>
  mergeConfig(sharedConfig(mode), webConfig),
)
