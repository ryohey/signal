import { defineConfig } from "vitest/config"
import react from "@vitejs/plugin-react"
import path from "path"
import { reactCompilerBabelConfig } from "./reactCompiler.mts"

export default defineConfig({
  plugins: [react({ babel: reactCompilerBabelConfig })],
  test: {
    globals: true,
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    include: ["**/*.test.{ts,tsx}"],
  },
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
})
