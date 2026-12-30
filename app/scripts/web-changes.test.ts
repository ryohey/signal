// @vitest-environment node
import {
  mkdirSync,
  mkdtempSync,
  realpathSync,
  rmSync,
  writeFileSync,
} from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { afterEach, beforeAll, describe, expect, it } from "vitest"
import { plan } from "../../scripts/web-inputs.mjs"
import { changedNames, type Fingerprint } from "./compare-builds.mts"
import { webFingerprint } from "./web-changes.mts"

describe("web inputs", () => {
  it.each([
    "electron/src/index.ts",
    "electron/fastlane/Fastfile",
    "electron/package.json",
    "app/vite-electron.config.mts",
    ".github/workflows/store-release.yml",
    "changelog/desktop.mjs",
    "changelog/desktop-import.json",
    "changelog/github.mjs",
    "packages/core/src/a.test.ts",
    "app/src/App.test.tsx",
    "app/scripts/electron-changes.mts",
    "hosting/README.md",
    "feature-map/scenarios/foo.yaml",
  ])("skips %s", (file) => expect(plan([file])).toBe("skip"))

  it.each([
    "app/generate-service-worker.mjs",
    "app/vite.shared.mts",
    "app/auth.html",
    "app/public/favicon.svg",
    "app/src/images/icon.svg",
    "app/src/services/playbackTimer.worker.ts",
    "packages/core/src/helpers/platform.ts",
    "electron/assets/soundfonts/A320U.sf2",
    "electron/assets/soundfonts/package.json",
    "pnpm-lock.yaml",
    "hosting/src/routes.ts",
    "hosting/wrangler.jsonc",
    "changelog/web.mjs",
  ])("builds for %s even in a mixed diff", (file) =>
    expect(plan(["electron/src/index.ts", "app/src/App.tsx", file])).toBe(
      "build",
    ),
  )

  it.each([
    "app/src/App.tsx",
    "packages/core/src/index.ts",
    "changelog/entries/20260101-one.md",
  ])("compares %s", (file) => expect(plan([file])).toBe("compare"))
})

const source = {
  "app/src/index.tsx": `import { isRunningInElectron, value } from "@signal-app/core"
import "./register"
import { desktop } from "./desktop"
if (isRunningInElectron()) desktop()
else console.log("browser", value)`,
  "app/src/register.ts": 'console.log("side effect")',
  "app/src/desktop.ts": 'export const desktop = () => console.log("desktop")',
  "app/src/auth/index.tsx": 'console.log("auth")',
  "app/src/auth/connect.tsx": 'console.log("connect")',
  "packages/core/package.json": '{"name":"@signal-app/core"}',
  "packages/core/src/index.ts": `export const value = 1
export function isRunningInElectron() { return !!window.electronAPI }`,
}
const note = (platforms: string) => `---
id: 20260101-item
type: feature
sources: [test]
${platforms}
---
## en
New.
## ja
新機能。
`
const roots: string[] = []
async function build(overrides: Record<string, string> = {}) {
  const root = realpathSync(mkdtempSync(path.join(tmpdir(), "signal-web-")))
  roots.push(root)
  mkdirSync(path.join(root, "changelog/entries"), { recursive: true })
  for (const [name, text] of Object.entries({ ...source, ...overrides })) {
    mkdirSync(path.dirname(path.join(root, name)), { recursive: true })
    writeFileSync(path.join(root, name), text)
  }
  return webFingerprint(root)
}
let before: Fingerprint
beforeAll(async () => {
  before = await build()
})
afterEach(() => {
  for (const root of roots.splice(0)) rmSync(root, { recursive: true })
})

describe("web output", () => {
  it("ignores Electron-only code and desktop notes", async () => {
    const after = await build({
      "app/src/index.tsx": source["app/src/index.tsx"].replace(
        ") desktop()",
        ") desktop(42)",
      ),
      "app/src/desktop.ts": source["app/src/desktop.ts"].replace(
        '"desktop"',
        '"changed"',
      ),
      "changelog/entries/20260101-item.md": note("platforms: [mac, windows]"),
    })
    expect(changedNames(before, after)).toEqual([])
  })
  it.each(["", "platforms: [web]"])(
    "includes shared and Web notes (%s)",
    async (platforms) => {
      const after = await build({
        "changelog/entries/20260101-item.md": note(platforms),
      })
      expect(changedNames(before, after)).toEqual(["app-changelog.json"])
    },
  )
  it.each([
    ["app/src/index.tsx", "browser"],
    ["app/src/auth/index.tsx", "auth"],
    ["app/src/auth/connect.tsx", "connect"],
    ["app/src/register.ts", "side effect"],
    ["packages/core/src/index.ts", "1"],
  ] as const)("detects browser changes in %s", async (file, text) => {
    const after = await build({ [file]: source[file].replace(text, "42") })
    // A package constant can be inlined into the importing page.
    expect(changedNames(before, after)).not.toEqual([])
  })
})
