import path from "node:path"
import react from "@vitejs/plugin-react"
import { defineConfig, loadEnv, mergeConfig, type UserConfig } from "vite"
import checker from "vite-plugin-checker"
import svgr from "vite-plugin-svgr"
import { reactCompiler } from "./reactCompiler.mts"

export const defineAppConfig = (config: UserConfig) =>
  defineConfig(({ mode }) => {
    const shared: UserConfig = {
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
          "FIREBASE_",
        ),
      },
    }
    return mergeConfig(shared, config)
  })
