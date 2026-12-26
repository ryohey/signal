import { readFileSync } from "node:fs"
import path from "node:path"
import { parseSync, traverse } from "@babel/core"
import babel from "@rolldown/plugin-babel"
import { reactCompilerPreset } from "@vitejs/plugin-react"
import type { PluginOptions } from "babel-plugin-react-compiler"

// Source directories compiled by React Compiler, including workspace packages
// bundled into the app from their source.
export const sourceDirs = [
  "src",
  "../packages/ui/src",
  "../packages/dialog-hooks/src",
].map((dir) => path.join(import.meta.dirname, dir) + path.sep)

// The compiler reports errors even for functions with the "use no memo"
// directive, so check the source to keep those quiet.
export const hasOptOutDirective = (filename: string, fnEnd: number) => {
  const ast = parseSync(readFileSync(filename, "utf8"), {
    filename,
    babelrc: false,
    configFile: false,
    parserOpts: {
      plugins: filename.endsWith("x") ? ["typescript", "jsx"] : ["typescript"],
    },
  })
  let found = false
  if (ast !== null) {
    traverse(ast, {
      Function({ node }) {
        if (
          node.end === fnEnd &&
          node.body.type === "BlockStatement" &&
          node.body.directives.some(({ value }) => value.value === "use no memo")
        ) {
          found = true
        }
      },
    })
  }
  return found
}

// React Compiler compiles every component and hook in sourceDirs (opt-out
// mode). Add the "use no memo" directive to a component/hook that the compiler
// cannot handle or that does not follow the Rules of React.
export const isCompilerSource = (filename: string) =>
  sourceDirs.some((dir) => filename.startsWith(dir))

type LoggerEvent = Parameters<
  NonNullable<NonNullable<PluginOptions["logger"]>["logEvent"]>
>[1]

// A bailout the compiler reports for a function without "use no memo".
export const isUnexpectedBailout = (
  filename: string | null,
  event: LoggerEvent,
) => {
  if (event.kind !== "CompileError" && event.kind !== "PipelineError") {
    return false
  }
  const fnEnd = event.fnLoc?.end.index
  return !(
    filename !== null &&
    fnEnd !== undefined &&
    hasOptOutDirective(filename, fnEnd)
  )
}

const options: Partial<PluginOptions> = {
  compilationMode: "infer",
  sources: isCompilerSource,
  logger: {
    logEvent(filename, event) {
      // Surface bailouts; otherwise they silently stay uncompiled.
      if (isUnexpectedBailout(filename, event)) {
        console.warn(`[react-compiler] ${filename}:`, event)
      }
    },
  },
}

export const reactCompiler = () =>
  babel({ presets: [reactCompilerPreset(options)] })
