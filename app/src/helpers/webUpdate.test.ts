import { afterEach, expect, it, vi } from "vitest"
import {
  activateUpdate,
  getUpdate,
  recordWeek,
  watchUpdates,
} from "./webUpdate"

afterEach(() => vi.unstubAllGlobals())

it("only announces a newer week after a successful startup", () => {
  localStorage.clear()
  expect(recordWeek("2026-12-21", localStorage)).toBe(false)
  expect(recordWeek("2026-12-28", localStorage)).toBe(true)
  expect(recordWeek("2026-12-28", localStorage)).toBe(false)
  expect(recordWeek("2026-12-21", localStorage)).toBe(false)
  expect(recordWeek("2026-12-28", localStorage)).toBe(false)
  localStorage.clear()
})

it("waits for the selected worker and makes other tabs eligible for manual reload", async () => {
  const worker = Object.assign(new EventTarget(), { postMessage: vi.fn() })
  const reg = Object.assign(new EventTarget(), {
    active: new EventTarget(),
    installing: worker,
    waiting: null as EventTarget | null,
    update: vi.fn().mockResolvedValue(undefined),
  })
  const sw = Object.assign(new EventTarget(), {
    controller: reg.active,
    register: vi.fn().mockResolvedValue(reg),
  })
  vi.stubGlobal("navigator", { serviceWorker: sw })
  await watchUpdates(sw as unknown as ServiceWorkerContainer)
  expect(reg.update).toHaveBeenCalled()
  expect(getUpdate()).toBeNull()
  reg.waiting = worker
  worker.dispatchEvent(new Event("statechange"))
  expect(getUpdate()).toBe("waiting")
  expect(worker.postMessage).not.toHaveBeenCalled()
  const activation = activateUpdate()
  expect(worker.postMessage).toHaveBeenCalledWith({ type: "SKIP_WAITING" })
  reg.waiting = null
  sw.controller = worker
  sw.dispatchEvent(new Event("controllerchange"))
  expect(await activation).toBe(true)
  expect(getUpdate()).toBe("reload")
  expect(await activateUpdate()).toBe(true)
})
