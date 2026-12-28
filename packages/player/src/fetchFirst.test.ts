import { afterEach, expect, it, vi } from "vitest"
import { fetchFirst } from "./fetchFirst"

const file = new Uint8Array([1, 2, 3])

const serve = (servers: Record<string, () => Promise<Response>>) => {
  const fetch = vi.fn((url: string, { signal }: { signal: AbortSignal }) =>
    Promise.race([
      servers[url]?.() ?? Promise.reject(new TypeError("Failed to fetch")),
      new Promise<never>((_, reject) => {
        signal.addEventListener("abort", () => reject(signal.reason))
      }),
    ]),
  )
  vi.stubGlobal("fetch", fetch)
  return fetch
}

const brokenOff = async () =>
  new Response(
    new ReadableStream({
      start(controller) {
        controller.enqueue(file)
        controller.error(new TypeError("network error"))
      },
    }),
  )

afterEach(() => {
  vi.unstubAllGlobals()
})

it("does not touch the other URLs when the first one works", async () => {
  const fetch = serve({ a: async () => new Response(file) })
  expect(new Uint8Array(await fetchFirst(["a", "b"]))).toEqual(file)
  expect(fetch).toHaveBeenCalledTimes(1)
})

it.each([
  ["cannot be reached", () => Promise.reject(new TypeError("Failed to fetch"))],
  ["does not have the file", async () => new Response("", { status: 404 })],
  ["breaks off", brokenOff],
  ["does not answer", () => new Promise<Response>(() => {})],
])("goes on to the next URL when one %s", async (_, server) => {
  serve({ a: server, b: async () => new Response(file) })
  expect(new Uint8Array(await fetchFirst(["a", "b"], 10))).toEqual(file)
})

it("fails with the last error when no URL works", async () => {
  serve({ b: async () => new Response("", { status: 500 }) })
  await expect(fetchFirst(["a", "b"])).rejects.toThrow("500 from b")
})
