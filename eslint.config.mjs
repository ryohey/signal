import parser from "@typescript-eslint/parser"
import compat from "eslint-plugin-compat"

// Biome does the linting. This only finds Web APIs that the browsers of
// "browserslist" in package.json do not have. The "lib" of tsconfig.base.json
// does the same for JavaScript itself.
export default [
  { ignores: ["**/*.test.*"] },
  {
    ...compat.configs["flat/recommended"],
    files: ["**/*.{ts,tsx}"],
    languageOptions: { parser },
    settings: {
      lintAllEsApis: true,
      // The app does without these where they are missing. Check that before
      // adding one.
      polyfills: ["navigator.requestMIDIAccess", "navigator.bluetooth"],
    },
  },
]
