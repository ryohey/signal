// This first pass runs before installing dependencies.
import { execFileSync } from "node:child_process"
import { appendFileSync } from "node:fs"
import { pathToFileURL } from "node:url"

function input(file) {
  if (file.startsWith("electron/assets/soundfonts/"))
    return /\.sf2$|\/package\.json$/.test(file) ? "build" : "skip"
  if (file.startsWith("app/public/") || file.startsWith("hosting/public/"))
    return "build"
  if (file.startsWith("changelog/entries/")) return "compare"
  if (/\.(md|test\.tsx?|spec\.tsx?)$/.test(file)) return "skip"
  if (
    /^(app\/scripts\/|app\/vite-electron\.|app\/vitest\.|packages\/feature-replay\/)/.test(
      file,
    )
  )
    return "skip"
  // The bundle comparison replaces platform checks and externalizes workers.
  if (
    file === "packages/core/src/helpers/platform.ts" ||
    file.endsWith(".worker.ts")
  )
    return "build"
  if (/^(app|packages\/[^/]+)\/src\/.*\.tsx?$/.test(file)) return "compare"
  if (/^(app|packages|hosting)\//.test(file)) return "build"
  if (/^changelog\/(web|entries)\.mjs$/.test(file)) return "build"
  if (
    [
      ".nvmrc",
      ".npmrc",
      "package.json",
      "pnpm-lock.yaml",
      "pnpm-workspace.yaml",
      "tsconfig.base.json",
      "turbo.json",
    ].includes(file)
  )
    return "build"
  return "skip"
}

export function plan(files) {
  const inputs = files.map(input)
  if (inputs.includes("build")) return "build"
  return inputs.includes("compare") ? "compare" : "skip"
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const base = process.argv[2]
  let result = "build"
  if (base && !/^0+$/.test(base)) {
    try {
      const files = execFileSync(
        "git",
        ["diff", "--no-renames", "--name-only", "-z", base, "HEAD", "--"],
        { encoding: "utf8" },
      )
        .split("\0")
        .filter(Boolean)
      result = plan(files)
    } catch {
      console.warn("Could not compare revisions. Building the web app.")
    }
  }
  console.log("Web deployment:", result)
  if (process.env.GITHUB_OUTPUT)
    appendFileSync(process.env.GITHUB_OUTPUT, `plan=${result}\n`)
}
