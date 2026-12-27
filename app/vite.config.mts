import path from "node:path"
import { defineConfig, mergeConfig, type UserConfig } from "vite"
import { sharedConfig } from "./vite.shared.mts"

const webConfig: UserConfig = {
  plugins: [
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
      input: { auth: path.resolve(import.meta.dirname, "auth.html") },
    },
    sourcemap: true,
  },
  resolve: { dedupe: ["react", "react-dom"] },
}

export default defineConfig(({ mode }) =>
  mergeConfig(sharedConfig(mode), webConfig),
)
