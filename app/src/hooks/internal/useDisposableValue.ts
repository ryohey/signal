import { useEffect, useState } from "react"

type Disposable = { dispose?: () => void }

// Creates a value from core instances, and disposes it when `deps` change or
// the component unmounts. The value is created in an effect rather than in
// useMemo, so StrictMode's simulated remount creates a fresh value instead of
// reusing one that was already disposed. Returns undefined until created.
export function useDisposableValue<T extends Disposable>(
  create: () => T | undefined,
  deps: readonly unknown[],
): T | undefined {
  const [value, setValue] = useState<T>()

  // `create` must depend only on `deps`
  useEffect(() => {
    const newValue = create()
    setValue(newValue)
    return () => newValue?.dispose?.()
  }, deps)

  return value
}
