import { defineConfig, mergeConfig } from "vite"
import { sharedConfig } from "./vite.shared.mts"

export default defineConfig(({ mode }) =>
  mergeConfig(sharedConfig(mode), { base: "./" }),
)
