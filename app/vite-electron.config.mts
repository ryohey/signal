import react from "@vitejs/plugin-react"
import path from "path"
import { reactCompiler } from "./reactCompiler.mts"
import { defineConfig, loadEnv } from "vite"
import checker from "vite-plugin-checker"
import svgr from "vite-plugin-svgr"

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, path.join(process.cwd(), ".."), "FIREBASE_")

  return {
    base: "./",
    plugins: [
      checker({
        typescript: true,
      }),
      react(), reactCompiler(),
      svgr({
        include: "**/*.svg",
        svgrOptions: {
          plugins: ["@svgr/plugin-svgo", "@svgr/plugin-jsx"],
          exportType: "default",
        },
      }),
    ],
    build: {
      rolldownOptions: {
        input: {
          main: path.resolve(import.meta.dirname, "edit.html"),
        },
      },
    },
    publicDir: "public",
    server: {
      port: 3000,
    },
    resolve: {
      alias: {
        react: path.resolve(import.meta.dirname, "node_modules/react"),
      },
    },
    envDir: "..",
    define: {
      "process.env": env,
    },
  }
})
