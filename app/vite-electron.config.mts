import react from "@vitejs/plugin-react"
import path from "path"
import { reactCompilerBabelConfig } from "./reactCompiler.mts"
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
      react({ babel: reactCompilerBabelConfig }),
      svgr({
        include: "**/*.svg",
        svgrOptions: {
          plugins: ["@svgr/plugin-svgo", "@svgr/plugin-jsx"],
          exportType: "default",
        },
      }),
    ],
    build: {
      rollupOptions: {
        input: {
          main: path.resolve(__dirname, "edit.html"),
        },
      },
    },
    publicDir: "public",
    server: {
      port: 3000,
    },
    resolve: {
      alias: {
        react: path.resolve(__dirname, "node_modules/react"),
      },
    },
    envDir: "..",
    define: {
      "process.env": env,
    },
  }
})
