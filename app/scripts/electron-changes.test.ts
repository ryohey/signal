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
import { changedNames, type Fingerprint } from "./compare-builds.mts"
import { getFingerprint } from "./electron-changes.mts"

const files = {
  "app/vite.config.mts": `export default { base: "/" }`,
  "app/vite.shared.mts": `export default { base: "./" }`,
  "package.json": `{ "scripts": { "build:electron": "build", "dev": "dev" } }`,
  "app/package.json": `{ "scripts": { "build:electron": "vite build" } }`,
  "app/src/index.tsx": `
import { isRunningInElectron } from "@signal-app/core"
import { ElectronOnly } from "./ElectronOnly"
import { Shared } from "./Shared"
export const App = () => {
  if (isRunningInElectron()) {
    window.electronAPI.ready()
  } else {
    console.log("web")
  }
  return <Shared>{isRunningInElectron() && <ElectronOnly />}</Shared>
}`,
  "app/src/ElectronOnly.tsx": `
export const ElectronOnly = () => <p>desktop</p>`,
  "app/src/Shared.tsx": `
export const Shared = ({ children }) => <div>{children}</div>`,
  "packages/core/package.json": `{ "name": "@signal-app/core" }`,
  "packages/core/src/index.ts": `export * from "./helpers/platform"`,
  "packages/core/src/helpers/platform.ts": `
export function isRunningInElectron() {
  return navigator.userAgent.includes("electron")
}`,
  "electron/package.json": `{ "scripts": { "build": "rollup", "dev": "dev" } }`,
  "electron/src/index.ts": `import { app } from "electron"
app.start()`,
  "electron/src/preload.ts": `console.log("preload")`,
  "electron/forge.config.js": `module.exports = {}`,
}

const roots: string[] = []

const fingerprint = (changes: Partial<typeof files> = {}) => {
  const root = realpathSync(mkdtempSync(path.join(tmpdir(), "signal-test-")))
  roots.push(root)
  for (const [name, content] of Object.entries({ ...files, ...changes })) {
    mkdirSync(path.dirname(path.join(root, name)), { recursive: true })
    writeFileSync(path.join(root, name), content)
  }
  return getFingerprint(root)
}

// Only the changed fixture needs to be bundled for each case.
let baseline: Fingerprint
beforeAll(async () => {
  baseline = await fingerprint()
}, 30_000)

const changedBy = async (
  file: keyof typeof files,
  before: string,
  after: string,
) => {
  const content = files[file].replace(before, after)
  expect(content).not.toBe(files[file])
  return changedNames(baseline, await fingerprint({ [file]: content }))
}

afterEach(() => {
  for (const root of roots.splice(0)) {
    rmSync(root, { recursive: true })
  }
})

describe("electron-changes", { timeout: 30_000 }, () => {
  it.each([
    ["app/vite.shared.mts", "./", "/"],
    ["app/src/index.tsx", ".ready()", ".notReady()"],
    ["app/src/index.tsx", "<ElectronOnly />", "<ElectronOnly isNew />"],
    ["app/src/ElectronOnly.tsx", "desktop", "changed"],
    ["electron/src/index.ts", "app.start()", "app.stop()"],
    ["electron/forge.config.js", "{}", "{ a: 1 }"],
    ["electron/package.json", "rollup", "rollup -c"],
    ["package.json", `"build"`, `"build2"`],
  ] as const)(
    "finds a change of the desktop app in %s (%s)",
    async (file, before, after) => {
      expect(await changedBy(file, before, after)).toEqual([file])
    },
  )

  it.each([
    ["app/vite.config.mts", "/", "/web/"],
    ["app/src/index.tsx", `"web"`, `"changed"`],
    ["app/src/index.tsx", "  return", "  console.log(1)\n  return"],
    ["app/src/Shared.tsx", "div>{", "div>shared{"],
    ["app/src/ElectronOnly.tsx", "export", "// a comment\nexport"],
    ["electron/src/index.ts", "app.", "// a comment\napp."],
    ["electron/package.json", `"dev": "dev"`, `"dev": "changed"`],
    ["package.json", `"dev": "dev"`, `"dev": "changed"`],
  ] as const)(
    "ignores other changes in %s (%s)",
    async (file, before, after) => {
      expect(await changedBy(file, before, after)).toEqual([])
    },
  )
})
