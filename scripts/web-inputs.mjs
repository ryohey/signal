// This first pass runs before installing dependencies, including on Vercel.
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
  const vercel = process.argv[2] === "--vercel"
  const base = vercel ? process.env.VERCEL_GIT_PREVIOUS_SHA : process.argv[2]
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
      if (!vercel || !files.includes("vercel.json")) result = plan(files)
    } catch {
      console.warn("Could not compare revisions. Building the web app.")
    }
  }
  console.log("Web deployment:", result)
  // Vercel runs this before Vite is installed. Exit 0 cancels the build.
  if (vercel) process.exitCode = result === "skip" ? 0 : 1
  else if (process.env.GITHUB_OUTPUT)
    appendFileSync(process.env.GITHUB_OUTPUT, `plan=${result}\n`)
}
