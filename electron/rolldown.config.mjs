import { defineConfig } from "rolldown"

export default defineConfig([
  {
    input: "src/preload.ts",
    platform: "node",
    external: ["electron"],
    output: {
      file: "dist/preload.js",
      format: "cjs",
    },
  },
  {
    input: "src/index.ts",
    platform: "node",
    external: ["electron"],
    output: {
      file: "dist/index.js",
      format: "cjs",
    },
  },
])
