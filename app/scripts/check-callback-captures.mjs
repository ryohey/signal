// Reports callbacks passed to CALLBACK_HOOKS (useSongCallback, ...) that
// capture variables from the enclosing component or hook. Such callbacks must
// depend only on the object they receive and their own arguments; compose other
// values outside the callback instead.
import { createRequire } from "node:module"
import { pathToFileURL } from "node:url"

const require = createRequire(import.meta.url)
const ts = require("typescript")

// Hook name -> index of its callback argument
export const CALLBACK_HOOKS = {
  useSongCallback: 0,
  useTrackCallback: 1,
  useSongEditor: 0,
  useTrackEditor: 1,
  useDisposableTrackEditor: 1,
  useConductorTrackEditor: 0,
}

export function findCallbackCaptures(program, hookNames = CALLBACK_HOOKS) {
  const checker = program.getTypeChecker()
  const hooks = new Map(Object.entries(hookNames))
  const results = []

  for (const sourceFile of program.getSourceFiles()) {
    if (
      sourceFile.isDeclarationFile ||
      sourceFile.fileName.includes("/node_modules/")
    ) {
      continue
    }

    // Declared in this file, outside `container`, and not at module scope
    const isRenderScoped = (identifier, container) => {
      const symbol = ts.isShorthandPropertyAssignment(identifier.parent)
        ? checker.getShorthandAssignmentValueSymbol(identifier.parent)
        : checker.getSymbolAtLocation(identifier)
      const declaration = symbol?.valueDeclaration ?? symbol?.declarations?.[0]
      return (
        declaration !== undefined &&
        declaration.getSourceFile() === sourceFile &&
        !(declaration.pos >= container.pos && declaration.end <= container.end) &&
        !ts.isSourceFile(getScope(declaration))
      )
    }

    const report = (hook, identifier) => {
      const { line, character } = sourceFile.getLineAndCharacterOfPosition(
        identifier.getStart(),
      )
      results.push({
        fileName: sourceFile.fileName,
        line: line + 1,
        column: character + 1,
        hook,
        name: identifier.text,
      })
    }

    const visit = (node) => {
      if (
        ts.isCallExpression(node) &&
        ts.isIdentifier(node.expression) &&
        hooks.has(node.expression.text)
      ) {
        const hook = node.expression.text
        const callback = node.arguments[hooks.get(hook)]

        if (callback && ts.isIdentifier(callback)) {
          // A function declared in the component can capture anything
          if (isRenderScoped(callback, callback)) {
            report(hook, callback)
          }
        } else if (
          callback &&
          (ts.isArrowFunction(callback) || ts.isFunctionExpression(callback))
        ) {
          const reported = new Set()
          const check = (n) => {
            if (
              ts.isIdentifier(n) &&
              !isPropertyName(n) &&
              !reported.has(n.text) &&
              isRenderScoped(n, callback)
            ) {
              reported.add(n.text)
              report(hook, n)
            }
            ts.forEachChild(n, check)
          }
          check(callback.body)
        }
      }
      ts.forEachChild(node, visit)
    }
    visit(sourceFile)
  }

  return results
}

// Nearest function or source file that owns the declaration
function getScope(declaration) {
  let node = declaration.parent
  while (node && !ts.isSourceFile(node) && !ts.isFunctionLike(node)) {
    node = node.parent
  }
  return node
}

// `b` in `a.b` or `{ b: 1 }` is not a variable reference
function isPropertyName(identifier) {
  const { parent } = identifier
  return (
    (ts.isPropertyAccessExpression(parent) && parent.name === identifier) ||
    (ts.isPropertyAssignment(parent) && parent.name === identifier)
  )
}

function createProgramFromTsconfig(dir) {
  const configPath = ts.findConfigFile(dir, ts.sys.fileExists, "tsconfig.json")
  const { config } = ts.readConfigFile(configPath, ts.sys.readFile)
  const parsed = ts.parseJsonConfigFileContent(config, ts.sys, dir)
  return ts.createProgram(parsed.fileNames, parsed.options)
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const cwd = process.cwd()
  const results = findCallbackCaptures(createProgramFromTsconfig(cwd))
  for (const r of results) {
    const file = r.fileName.replace(`${cwd}/`, "")
    console.error(
      `${file}:${r.line}:${r.column} ${r.hook} callback captures "${r.name}". Pass it as an argument or compose it outside the callback.`,
    )
  }
  process.exitCode = results.length > 0 ? 1 : 0
}
