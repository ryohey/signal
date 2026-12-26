import react from "@vitejs/plugin-react"
import path from "path"
import { defineConfig, loadEnv } from "vite"
import checker from "vite-plugin-checker"
import svgr from "vite-plugin-svgr"
import { reactCompiler } from "./reactCompiler.mts"

export const createConfig = (target: "web" | "electron") =>
  defineConfig(({ mode }) => {
    const web = target === "web"
    const env = loadEnv(mode, path.join(process.cwd(), ".."), "FIREBASE_")

    return {
      base: web ? "/" : "./",
      plugins: [
        checker({
          typescript: true,
        }),
        react(),
        reactCompiler(),
        svgr({
          include: "**/*.svg",
          svgrOptions: {
            plugins: ["@svgr/plugin-svgo", "@svgr/plugin-jsx"],
            exportType: "default",
          },
        }),
        web && {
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
              if (/^\/(home|profile|users\/|songs\/)/.test(req.url ?? "")) {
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
            main: path.resolve(import.meta.dirname, "edit.html"),
            ...(web && {
              auth: path.resolve(import.meta.dirname, "auth.html"),
            }),
          },
        },
        sourcemap: web,
      },
      publicDir: "public",
      server: {
        port: 3000,
      },
      resolve: {
        alias: {
          react: path.resolve(import.meta.dirname, "node_modules/react"),
        },
        dedupe: web ? ["react", "react-dom"] : [],
      },
      envDir: "..",
      define: {
        "process.env": env,
      },
    }
  })

export default createConfig("web")
