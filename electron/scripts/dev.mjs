import { spawn } from "node:child_process"
import { setTimeout as sleep } from "node:timers/promises"
import electronPath from "electron"
import { watch } from "rollup"
import { loadConfigFile } from "rollup/loadConfigFile"

// Runs the app from source. The window opens once the main process, the
// preload script and the dev server of the app are all ready, and opens again
// after a change to the main process or the preload script.

// the page that src/index.ts opens during development
const PAGE = "http://localhost:3000/edit"

const isServed = async () => {
  try {
    return (await fetch(PAGE)).ok
  } catch {
    return false
  }
}

const waitForPage = async () => {
  if (await isServed()) {
    return
  }
  console.log(`Waiting for ${PAGE}`)
  while (!(await isServed())) {
    await sleep(200)
  }
}

let running = null

const stop = async () => {
  const child = running
  if (child === null) {
    return
  }
  const isClosed = new Promise((resolve) => child.once("exit", resolve))
  // without asking about unsaved changes
  child.kill("SIGKILL")
  await isClosed
}

const start = () => {
  const child = spawn(electronPath, ["."], { stdio: "inherit" })
  running = child
  child.once("exit", () => {
    running = null
  })
}

const restart = async () => {
  await waitForPage()
  // the last one has to be gone, because only one can run at a time
  await stop()
  start()
}

const { options, warnings } = await loadConfigFile("rollup.config.js", {
  bundleConfigAsCjs: true,
})

let hasFailed = false
let lastRestart = Promise.resolve()

const watcher = watch(options)
watcher.on("event", (event) => {
  switch (event.code) {
    case "START":
      hasFailed = false
      break
    case "BUNDLE_END":
      warnings.flush()
      console.log(`Built ${event.output.join(", ")} in ${event.duration} ms`)
      event.result.close()
      break
    case "ERROR":
      hasFailed = true
      console.error(event.error)
      event.result?.close()
      break
    case "END":
      // after an error the running app stays open until the next build
      if (!hasFailed) {
        lastRestart = lastRestart.then(restart)
      }
      break
  }
})

for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => {
    running?.kill("SIGKILL")
    process.exit()
  })
}
