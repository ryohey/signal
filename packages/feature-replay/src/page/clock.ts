export type PageClock = {
  // stops following real time
  takeOver: () => void
  // runs everything that is due in the next `ms` milliseconds
  advance: (ms: number) => Promise<void>
  // the next time the browser lays out the page, in real time
  nextFrame: () => Promise<void>
}

// Replaces the clock of the page, so that playing a bar takes no real time and
// always gives the same result. Until takeOver() it follows real time, because
// starting the app waits for things that take real time.
//
// Runs inside the page, see runtime.ts.
export const installClock = () => {
  type Timer = {
    run: () => void
    at: number
    interval: number | null
  }

  const YIELD_EVERY = 50
  const FRAME = 16
  const realNow = performance.now.bind(performance)
  const realSetInterval = window.setInterval.bind(window)
  const realClearInterval = window.clearInterval.bind(window)
  const realRequestFrame = window.requestAnimationFrame.bind(window)
  const realDateNow = Date.now.bind(Date)
  const RealDate = Date
  const startOfDate = realDateNow() - realNow()

  const timers = new Map<number, Timer>()
  let now = realNow()
  let lastId = 0

  const addTimer = (run: () => void, delay: number, repeats: boolean) => {
    const wait = Math.max(Number(delay) || 0, repeats ? 1 : 0)
    timers.set(++lastId, {
      run,
      at: now + wait,
      interval: repeats ? wait : null,
    })
    return lastId
  }

  const removeTimer = (id: number | undefined) => {
    if (id !== undefined) {
      timers.delete(id)
    }
  }

  const runNext = (until: number): boolean => {
    let next: [number, Timer] | null = null
    for (const entry of timers) {
      if (entry[1].at <= until && (next === null || entry[1].at < next[1].at)) {
        next = entry
      }
    }
    if (next === null) {
      return false
    }
    const [id, timer] = next
    now = Math.max(now, timer.at)
    if (timer.interval === null) {
      timers.delete(id)
    } else {
      timer.at = now + timer.interval
    }
    try {
      timer.run()
    } catch (e) {
      reportError(e)
    }
    return true
  }

  const nextTask = () =>
    new Promise<void>((resolve) => {
      const channel = new MessageChannel()
      channel.port1.onmessage = () => resolve()
      channel.port2.postMessage(null)
    })

  const follow = realSetInterval(() => {
    const target = realNow()
    // timers that keep adding timers must not block the page
    for (let i = 0; i < 1000 && runNext(target); i++) {}
    now = Math.max(now, target)
  }, 4)

  const toCallback = (handler: TimerHandler, args: unknown[]) => () => {
    if (typeof handler === "function") {
      handler(...args)
    }
  }

  Object.assign(window, {
    setTimeout: (handler: TimerHandler, delay = 0, ...args: unknown[]) =>
      addTimer(toCallback(handler, args), delay, false),
    setInterval: (handler: TimerHandler, delay = 0, ...args: unknown[]) =>
      addTimer(toCallback(handler, args), delay, true),
    clearTimeout: removeTimer,
    clearInterval: removeTimer,
    requestAnimationFrame: (callback: FrameRequestCallback) =>
      addTimer(() => callback(now), FRAME, false),
    cancelAnimationFrame: removeTimer,
    // The timers in a worker follow real time. Without workers, the app uses
    // the timers above.
    Worker: undefined,
  })
  performance.now = () => now
  window.Date = class extends RealDate {
    constructor(...args: [] | [number | string]) {
      super(...((args.length === 0 ? [startOfDate + now] : args) as [number]))
    }
    static override now() {
      return startOfDate + now
    }
  } as DateConstructor

  window.__clock = {
    nextFrame: async () => {
      await new Promise((resolve) => realRequestFrame(resolve))
      await nextTask()
    },
    takeOver: () => realClearInterval(follow),
    advance: async (ms) => {
      const end = now + ms
      let lastYield = now
      while (runNext(end)) {
        await null
        if (now - lastYield >= YIELD_EVERY) {
          await nextTask()
          lastYield = now
        }
      }
      now = end
      await nextTask()
    },
  }
}
