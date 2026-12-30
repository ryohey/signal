// A worker can become active because another tab accepted an update.
// Keep showing a reload button here, but never reload the other tab.
type Update = "waiting" | "reload" | null
let status: Update = null
let registration: ServiceWorkerRegistration | undefined
const listeners = new Set<() => void>()
export const getUpdate = () => status
export function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export async function watchUpdates(sw: ServiceWorkerContainer) {
  let firstController = sw.controller
  const sync = () => {
    firstController ??= sw.controller
    status =
      registration?.waiting && registration.active
        ? "waiting"
        : sw.controller && sw.controller !== firstController
          ? "reload"
          : null
    for (const listener of listeners) {
      listener()
    }
  }
  sw.addEventListener("controllerchange", sync)
  const reg = await sw.register("/service-worker.js", {
    scope: "/edit",
    updateViaCache: "none",
  })
  registration = reg
  const watch = () => {
    reg.installing?.addEventListener("statechange", sync)
    reg.waiting?.addEventListener("statechange", sync)
    sync()
  }
  reg.addEventListener("updatefound", watch)
  watch()
  let lastCheck = 0
  const check = () => {
    lastCheck = Date.now()
    void reg.update().catch(() => {
      /* offline */
    })
  }
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && Date.now() - lastCheck >= 3600000) {
      check()
    }
  })
  window.addEventListener("online", check)
  check()
}

export async function activateUpdate() {
  const worker = registration?.waiting
  if (!worker) {
    return status === "reload"
  }
  return new Promise<boolean>((resolve) => {
    const sw = navigator.serviceWorker
    const finish = () => {
      clearTimeout(timeout)
      sw.removeEventListener("controllerchange", finish)
      resolve(sw.controller === worker)
    }
    const timeout = setTimeout(finish, 10000)
    sw.addEventListener("controllerchange", finish)
    try {
      worker.postMessage({ type: "SKIP_WAITING" })
    } catch {
      finish()
    }
  })
}

// Read the version of the bundle that actually started, even when offline.
// A stale tab must not overwrite a newer build's record.
export type UpdateNotice = "updated" | "with-notes" | null
export function recordBuild(
  builtAt: number,
  entryCount: number,
  storage: Storage,
): UpdateNotice {
  const key = "signal:lastWebBuild"
  const previous = JSON.parse(storage.getItem(key) ?? "null")
  if (previous && builtAt <= previous.builtAt) {
    return null
  }
  storage.setItem(key, JSON.stringify({ builtAt, entryCount }))
  if (!previous) {
    return null
  }
  return entryCount > previous.entryCount ? "with-notes" : "updated"
}
