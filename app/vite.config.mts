import react from "@vitejs/plugin-react"
import path from "path"
import { reactCompilerBabelConfig } from "./reactCompiler.mts"
import { defineConfig, loadEnv } from "vite"
import checker from "vite-plugin-checker"
import svgr from "vite-plugin-svgr"

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, path.join(process.cwd(), ".."), "FIREBASE_")

  return {
    plugins: [
      checker({
        typescript: true,
      }),
      react({ babel: reactCompilerBabelConfig }),
      svgr({
        include: "**/*.svg",
        svgrOptions: {
          plugins: ["@svgr/plugin-svgo", "@svgr/plugin-jsx"],
          exportType: "default",
        },
      }),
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
            if (req.url === "/home") {
              req.url = "/community"
            }
            if (req.url === "/profile") {
              req.url = "/community"
            }
            if (req.url?.startsWith("/users/")) {
              req.url = "/community"
            }
            if (req.url?.startsWith("/songs/")) {
              req.url = "/community"
            }
            next()
          })
        },
      },
    ],
    build: {
      rollupOptions: {
        input: {
          main: path.resolve(__dirname, "edit.html"),
          auth: path.resolve(__dirname, "auth.html"),
          community: path.resolve(__dirname, "community.html"),
        },
      },
      minify: false,
      sourcemap: true,
    },
    publicDir: "public",
    server: {
      port: 3000,
    },
    resolve: {
      alias: {
        react: path.resolve(__dirname, "node_modules/react"),
      },
      dedupe: [
        "react",
        "react-dom",
        "firebase",
        "firebase/app",
        "firebase/auth",
        "firebase/firestore",
        "firebase/functions",
      ],
    },
    envDir: "..",
    define: {
      "process.env": env,
    },
    optimizeDeps: {
      include: ["firebase/app", "firebase/firestore"],
    },
  }
})
