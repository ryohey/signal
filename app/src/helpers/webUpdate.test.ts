import { afterEach, expect, it, vi } from "vitest"
import {
  activateUpdate,
  getUpdate,
  recordBuild,
  watchUpdates,
} from "./webUpdate"

afterEach(() => vi.unstubAllGlobals())

it("announces each newer deployment even when no release notes exist", () => {
  localStorage.clear()
  expect(recordBuild(100, 0, localStorage)).toBeNull()
  expect(recordBuild(200, 0, localStorage)).toBe("updated")
  expect(recordBuild(200, 0, localStorage)).toBeNull()
  expect(recordBuild(300, 1, localStorage)).toBe("with-notes")
  expect(recordBuild(400, 1, localStorage)).toBe("updated")
  localStorage.clear()
})

it("ignores stale tabs and links to changes across skipped deployments", () => {
  localStorage.clear()
  expect(recordBuild(100, 10, localStorage)).toBeNull()
  expect(recordBuild(90, 9, localStorage)).toBeNull()
  expect(recordBuild(100, 10, localStorage)).toBeNull()
  expect(recordBuild(500, 13, localStorage)).toBe("with-notes")
  expect(recordBuild(500, 13, localStorage)).toBeNull()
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
