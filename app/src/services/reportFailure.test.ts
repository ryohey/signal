import { afterEach, beforeEach, expect, it, vi } from "vitest"

const captureException = vi.hoisted(() => vi.fn())
vi.mock("@sentry/browser", () => ({ captureException }))

let reportFailure: typeof import("./reportFailure").reportFailure

beforeEach(async () => {
  captureException.mockClear()
  vi.resetModules()
  ;({ reportFailure } = await import("./reportFailure"))
})

afterEach(() => vi.restoreAllMocks())

const answer = (status: number) => reportFailure(Promise.resolve({ status }))
const fail = () => reportFailure(Promise.reject(new TypeError("Failed")))
const getMessages = () =>
  captureException.mock.calls.map(([error]) => error.message)

it("reports every kind of failure once", async () => {
  for (const status of [500, 503, 429, 500]) {
    expect(await answer(status)).toEqual({ status })
  }
  await expect(fail()).rejects.toThrow("Failed")
  await expect(fail()).rejects.toThrow("Failed")
  expect(getMessages()).toEqual([
    "The backend answered 500",
    "The backend answered 503",
    "The backend answered 429",
    "The backend could not be reached",
  ])
})

it("does not report what is not the fault of the backend", async () => {
  for (const status of [200, 204, 401, 404, 413, 502]) {
    await answer(status)
  }
  vi.spyOn(navigator, "onLine", "get").mockReturnValue(false)
  await expect(fail()).rejects.toThrow("Failed")
  expect(captureException).not.toHaveBeenCalled()
})
