import { execFileSync } from "node:child_process"
import {
  existsSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  realpathSync,
  rmSync,
} from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { build, normalizePath, type Plugin } from "vite"

// Lines by name of a module or file
export type Fingerprint = Map<string, string[]>

export const changedNames = (before: Fingerprint, after: Fingerprint) =>
  [...new Set([...before.keys(), ...after.keys()])]
    .filter(
      (name) => before.get(name)?.join("\n") !== after.get(name)?.join("\n"),
    )
    .sort()

const workspacePackages = (root: string) => {
  const dir = path.join(root, "packages")
  return new Map(
    readdirSync(dir).map((name) => [
      JSON.parse(readFileSync(path.join(dir, name, "package.json"), "utf8"))
        .name as string,
      path.join(dir, name, "src/index.ts"),
    ]),
  )
}

// Bundles only the code of this repository. Libraries and assets stay as
// imports, so the base commit does not need its own node_modules.
export const bundle = async (
  root: string,
  entry: string[],
  isElectron?: boolean,
  moduleSideEffects = isElectron === undefined,
) => {
  const packages = workspacePackages(root)
  let isReplaced = false
  const plugin: Plugin = {
    name: "only-this-repository",
    enforce: "pre",
    async resolveId(id, importer) {
      if (importer === undefined) {
        return null
      }
      const source = packages.get(id)
      if (source !== undefined && existsSync(source)) {
        return source
      }
      if (id.startsWith(".")) {
        const file = await this.resolve(id, importer, { skipSelf: true })
        if (file !== null && /\.(ts|tsx|json)$/.test(file.id)) {
          return file
        }
      }
      return { id, external: true }
    },
    transform(code) {
      if (isElectron === undefined) {
        return null
      }
      // The calls, but not the definition
      return code.replace(/(?<!function )\bisRunningInElectron\(\)/g, () => {
        isReplaced = true
        return String(isElectron)
      })
    },
  }
  const result = await build({
    root,
    configFile: false,
    envFile: false,
    publicDir: false,
    logLevel: "error",
    plugins: [plugin],
    oxc: { jsx: { runtime: "automatic", development: false } },
    build: {
      write: false,
      minify: false,
      target: "esnext",
      modulePreload: false,
      rolldownOptions: {
        // The output names modules relative to this directory
        cwd: root,
        input: entry.map((file) => path.join(root, file)),
        preserveEntrySignatures: "strict",
        // Drop the modules that only the other side imports
        treeshake: { moduleSideEffects },
        output: { preserveModules: true, entryFileNames: "[name].js" },
      },
    },
  })
  if (isElectron !== undefined && !isReplaced) {
    throw new Error("No call of isRunningInElectron was found")
  }
  const outputs = Array.isArray(result) ? result : [result]
  return new Map(
    outputs
      .flatMap((r) => ("output" in r ? r.output : []))
      .flatMap((chunk) =>
        chunk.type === "chunk" && chunk.facadeModuleId !== null
          ? [
              [
                normalizePath(path.relative(root, chunk.facadeModuleId)),
                chunk.code,
              ] as const,
            ]
          : [],
      ),
  )
}

// Works on a copy, without the files that git does not track
export const getFingerprintOfCommit = async (
  commit: string,
  getFingerprint: (root: string) => Promise<Fingerprint>,
  paths: string[] = [],
) => {
  const root = realpathSync(mkdtempSync(path.join(tmpdir(), "signal-")))
  try {
    const archive = execFileSync("git", ["archive", commit, ...paths], {
      cwd: path.join(import.meta.dirname, "../.."),
      maxBuffer: 2 ** 30,
    })
    execFileSync("tar", ["-x", "-C", root], { input: archive })
    return await getFingerprint(root)
  } finally {
    rmSync(root, { recursive: true })
  }
}
