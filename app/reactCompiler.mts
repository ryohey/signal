import { readFileSync } from "node:fs"
import path from "node:path"
import type { PluginOptions } from "babel-plugin-react-compiler"
import ts from "typescript"

// Source directories compiled by React Compiler, including workspace packages
// bundled into the app from their source.
export const sourceDirs = [
  "src",
  "../packages/ui/src",
  "../packages/dialog-hooks/src",
  "../packages/firebaseui-web-react/src",
  "../packages/community/src",
].map((dir) => path.join(import.meta.dirname, dir) + path.sep)

// The compiler reports errors even for functions with the "use no memo"
// directive, so check the source to keep those quiet.
export const hasOptOutDirective = (filename: string, fnEnd: number) => {
  const sourceFile = ts.createSourceFile(
    filename,
    readFileSync(filename, "utf8"),
    ts.ScriptTarget.Latest,
    true,
  )
  let found = false
  const visit = (node: ts.Node) => {
    if (
      ts.isFunctionLike(node) &&
      node.end === fnEnd &&
      "body" in node &&
      node.body !== undefined &&
      ts.isBlock(node.body)
    ) {
      const first = node.body.statements[0]
      if (
        first !== undefined &&
        ts.isExpressionStatement(first) &&
        ts.isStringLiteral(first.expression) &&
        first.expression.text === "use no memo"
      ) {
        found = true
      }
    }
    ts.forEachChild(node, visit)
  }
  visit(sourceFile)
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

export const reactCompilerOptions = options

export const reactCompilerBabelConfig = {
  plugins: [["babel-plugin-react-compiler", options]],
}
