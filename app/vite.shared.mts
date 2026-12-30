import path from "node:path"
import react from "@vitejs/plugin-react"
import { loadEnv, type UserConfig } from "vite"
import checker from "vite-plugin-checker"
import svgr from "vite-plugin-svgr"
import rootPackage from "../package.json" with { type: "json" }
import { reactCompiler } from "./reactCompiler.mts"

// "safari >= 16.4" to "safari16.4"
const target = rootPackage.browserslist.map((browser) =>
  browser.replace("ios_saf", "ios").replace(" >= ", ""),
)

export const sharedConfig = (mode: string): UserConfig => ({
  plugins: [
    checker({ typescript: true }),
    react(),
    reactCompiler(),
    svgr({
      include: "**/*.svg",
      svgrOptions: {
        plugins: ["@svgr/plugin-svgo", "@svgr/plugin-jsx"],
        exportType: "default",
      },
    }),
  ],
  build: {
    target,
    rolldownOptions: {
      input: { main: path.resolve(import.meta.dirname, "edit.html") },
    },
  },
  server: { port: 3000 },
  resolve: {
    alias: {
      react: path.resolve(import.meta.dirname, "node_modules/react"),
    },
  },
  envDir: "..",
  define: {
    "process.env": loadEnv(
      mode,
      path.resolve(import.meta.dirname, ".."),
      // Everyone can read these in the bundle, so not SENTRY_AUTH_TOKEN
      [
        "FIREBASE_",
        "SENTRY_DSN",
        "VERCEL_ENV",
        "VERCEL_GIT_COMMIT_SHA",
        "SIGNAL_BUILD_TIME",
        "SIGNAL_CHANGELOG_COUNT",
      ],
    ),
  },
})
