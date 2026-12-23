// Fails when React Compiler bails out on a component or hook that does not
// opt out with "use no memo". The dev server only logs these, so a bailout
// would otherwise leave the function silently uncompiled.
import { readdirSync, readFileSync } from "node:fs"
import path from "node:path"
import { transformSync } from "@babel/core"
import {
  isCompilerSource,
  isUnexpectedBailout,
  sourceDirs,
} from "../reactCompiler.mts"

const isTarget = (file: string) =>
  /\.(ts|tsx)$/.test(file) &&
  !/\.test\.(ts|tsx)$/.test(file) &&
  !file.endsWith(".d.ts")

const listFiles = (dir: string): string[] =>
  readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      return listFiles(fullPath)
    }
    return isTarget(fullPath) ? [fullPath] : []
  })

const cwd = process.cwd()
let errors = 0

for (const file of sourceDirs.flatMap(listFiles)) {
  if (!isCompilerSource(file)) {
    continue
  }
  transformSync(readFileSync(file, "utf8"), {
    filename: file,
    babelrc: false,
    configFile: false,
    parserOpts: {
      plugins: file.endsWith(".tsx") ? ["typescript", "jsx"] : ["typescript"],
    },
    plugins: [
      [
        "babel-plugin-react-compiler",
        {
          compilationMode: "infer",
          logger: {
            logEvent(filename: string | null, event: never) {
              if (!isUnexpectedBailout(filename, event)) {
                return
              }
              const e = event as {
                fnLoc?: { start: { line: number; column: number } }
                detail?: {
                  reason?: string
                  options?: { reason?: string }
                }
              }
              const loc = e.fnLoc?.start
              const reason = e.detail?.reason ?? e.detail?.options?.reason
              console.error(
                `${path.relative(cwd, file)}:${loc?.line ?? 0}:${(loc?.column ?? 0) + 1} React Compiler bailed out: ${reason}. Fix it or add "use no memo".`,
              )
              errors++
            },
          },
        },
      ],
    ],
  })
}

process.exitCode = errors > 0 ? 1 : 0
