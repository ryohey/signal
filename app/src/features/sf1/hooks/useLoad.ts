import { useEffect, useEffectEvent, useState } from "react"

export type LoadState<T> =
  | { status: "loading" }
  | { status: "loaded"; data: T }
  | { status: "failed"; retry: () => void }

type Result<T> = { data: T } | { data?: undefined; error: unknown }

/**
 * Loads data when the component is mounted, and again when `key` changes.
 * Nothing is loaded while `key` is undefined.
 */
export function useLoad<T>(
  key: string | undefined,
  load: (key: string, signal: AbortSignal) => Promise<T>,
): LoadState<T> {
  const [attempt, setAttempt] = useState(0)
  const [result, setResult] = useState<{ id: string } & Result<T>>()
  const id = `${attempt}:${key}`

  const start = useEffectEvent(async (id: string, signal: AbortSignal) => {
    if (key === undefined) {
      return
    }
    try {
      const data = await load(key, signal)
      if (!signal.aborted) {
        setResult({ id, data })
      }
    } catch (error) {
      if (!signal.aborted) {
        console.warn("Failed to load", key, error)
        setResult({ id, error })
      }
    }
  })

  useEffect(() => {
    const controller = new AbortController()
    start(id, controller.signal)
    return () => controller.abort()
  }, [id])

  // The result can still be the one of the previous key
  if (result === undefined || result.id !== id) {
    return { status: "loading" }
  }
  return "error" in result
    ? { status: "failed", retry: () => setAttempt((n) => n + 1) }
    : { status: "loaded", data: result.data as T }
}
