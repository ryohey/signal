import { type DependencyList, useEffect } from "react"

export function useAsyncEffect(effect: () => unknown, deps?: DependencyList) {
  useEffect(() => {
    effect()
  }, deps)
}
