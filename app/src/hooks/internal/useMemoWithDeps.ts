import { useMemo } from "react"

// useMemo whose dependency list is passed in by the caller. The compiler only
// accepts array literals as useMemo dependencies, so this primitive opts out.
export function useMemoWithDeps<T>(
  create: () => T,
  deps: readonly unknown[],
): T {
  "use no memo"
  // deps are given by the caller
  return useMemo(create, deps)
}
