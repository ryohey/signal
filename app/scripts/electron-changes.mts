// Tells whether a change can affect the desktop app differently from the web
// app, so that CI builds the store packages only when it can.
//
// Usage: node app/scripts/electron-changes.mts <base commit> [head commit]
//
// Works like a C preprocessor with ELECTRON defined as 1 and as 0: the app is
// bundled twice, with `isRunningInElectron()` replaced by true and by false, and
// tree shaking removes the other side of each branch. The lines that only the
// first bundle has are the code of the desktop app. That code, and the files
// the packages are made from, are compared between the two commits.
import {
  appendFileSync,
  existsSync,
  readdirSync,
  readFileSync,
  statSync,
} from "node:fs"
import path from "node:path"
import { normalizePath } from "vite"
import {
  bundle,
  changedNames,
  type Fingerprint,
  getFingerprintOfCommit,
} from "./compare-builds.mts"

// Files of electron/ that the workflow does not use. The source and package.json
// are compared in another way, so that comments, types and other scripts do not
// count.
const ignoredFiles = [
  /^electron\/src\/.*\.ts$/,
  /^electron\/package\.json$/,
  /^electron\/scripts\/(dev|check-env|publish-windows-store|bumpBuildVersion|generate-icns)\.\w+$/,
  /^electron\/scripts\/generate-ico\//,
  /^electron\/RELEASE\.md$/,
  /^electron\/\.gitignore$/,
  /^electron\/fastlane\/release_notes\.txt$/,
]

const packagingFiles = [
  "electron",
  "app/vite-electron.config.mts",
  "app/vite.shared.mts",
  ".nvmrc",
  ".github/actions/build-electron",
  ".github/workflows/electron-build.yml",
]

// Lines of `code` that `other` does not have, in order. Drops imports and
// exports, because what matters is where they are used, and lines without a
// word, such as a closing bracket.
const linesOnlyIn = (code: string, other: string) => {
  const rest = new Map<string, number>()
  for (const line of other.split("\n")) {
    rest.set(line.trim(), (rest.get(line.trim()) ?? 0) + 1)
  }
  return code
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => {
      const count = rest.get(line) ?? 0
      rest.set(line, count - 1)
      return count <= 0 && /\w/.test(line) && !/^(import|export) /.test(line)
    })
}

const getAppCode = async (root: string): Promise<Fingerprint> => {
  const electron = await bundle(root, ["app/src/index.tsx"], true)
  const web = await bundle(root, ["app/src/index.tsx"], false)
  return new Map(
    [...electron]
      .map(
        ([name, code]) =>
          [name, linesOnlyIn(code, web.get(name) ?? "")] as const,
      )
      .filter(([, lines]) => lines.length > 0),
  )
}

const getMainProcessCode = async (root: string): Promise<Fingerprint> => {
  const modules = await bundle(root, [
    "electron/src/index.ts",
    "electron/src/preload.ts",
  ])
  return new Map([...modules].map(([name, code]) => [name, code.split("\n")]))
}

// The parts of the package.json files that the packages are made with
const getPackageJsons = (root: string): Fingerprint => {
  const read = (file: string) =>
    JSON.parse(readFileSync(path.join(root, file), "utf8"))
  const project = read("package.json")
  const app = read("app/package.json")
  const { scripts, ...electron } = read("electron/package.json")
  const toLines = (value: unknown) => JSON.stringify(value, null, 2).split("\n")
  return new Map([
    [
      "package.json",
      toLines([
        project.scripts["build:electron"],
        project.packageManager,
        project.engines,
      ]),
    ],
    ["app/package.json", toLines(app.scripts["build:electron"])],
    [
      "electron/package.json",
      toLines([electron, scripts.build, scripts["generate-appx-manifest"]]),
    ],
  ])
}

const getPackagingFiles = (root: string): Fingerprint =>
  new Map(
    packagingFiles
      .map((file) => path.join(root, file))
      .filter((file) => existsSync(file))
      .flatMap((file) =>
        statSync(file).isDirectory()
          ? readdirSync(file, { recursive: true, withFileTypes: true })
              .filter((entry) => entry.isFile())
              .map((entry) => path.join(entry.parentPath, entry.name))
          : [file],
      )
      .map((file) => [normalizePath(path.relative(root, file)), file] as const)
      .filter(([name]) => !ignoredFiles.some((pattern) => pattern.test(name)))
      .map(([name, file]) => [
        name,
        [
          String(statSync(file).mode & 0o111),
          ...readFileSync(file, "latin1").split("\n"),
        ],
      ]),
  )

export const getFingerprint = async (root: string): Promise<Fingerprint> =>
  new Map([
    ...(await getAppCode(root)),
    ...(await getMainProcessCode(root)),
    ...getPackageJsons(root),
    ...getPackagingFiles(root),
  ])

if (import.meta.main) {
  const [base, head = "HEAD"] = process.argv.slice(2)
  if (base === undefined) {
    throw new Error("Usage: electron-changes.mts <base commit> [head commit]")
  }
  const before = await getFingerprintOfCommit(base, getFingerprint)
  const after = await getFingerprintOfCommit(head, getFingerprint)
  const names = changedNames(before, after)
  const lines =
    names.length > 0
      ? ["The desktop app changes in:", ...names.map((name) => `- ${name}`)]
      : ["Nothing changes for the desktop app only."]
  console.log(lines.join("\n"))
  if (process.env["GITHUB_STEP_SUMMARY"] !== undefined) {
    appendFileSync(
      process.env["GITHUB_STEP_SUMMARY"],
      `${[lines[0], "", ...lines.slice(1)].join("\n")}\n`,
    )
  }
  if (process.env["GITHUB_OUTPUT"] !== undefined) {
    appendFileSync(
      process.env["GITHUB_OUTPUT"],
      `changed=${names.length > 0}\n`,
    )
  }
}
