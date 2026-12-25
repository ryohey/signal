import { spawn } from "node:child_process"
import { existsSync } from "node:fs"
import path from "node:path"

// Starts the Firebase emulators of signal-backend, on the ports that a
// development build of the app connects to
const backend = path.resolve(import.meta.dirname, "../../signal-backend")

if (!existsSync(path.join(backend, "package.json"))) {
  console.error(`The Firebase emulators are in another repository. Clone it next to this one:

  git clone https://github.com/ryohey/signal-backend ${JSON.stringify(backend)}
  pnpm --dir ${JSON.stringify(backend)} install
`)
  process.exit(1)
}

// The shell finds pnpm on Windows, where it is a .cmd file
spawn("pnpm run emulators", {
  cwd: backend,
  stdio: "inherit",
  shell: true,
}).on("exit", (code) => process.exit(code ?? 1))
