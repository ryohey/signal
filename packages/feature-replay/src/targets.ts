import { execFileSync } from "node:child_process"
import fs from "node:fs"
import http from "node:http"
import path from "node:path"

// Builds of the app that logs are replayed against. The first one is the
// baseline the others are compared with.
export const BASELINE = "main"

const TARGET_REFS: Record<string, string> = {
  main: "origin/main",
  "remove-root-store": "origin/remove-root-store",
  // What the packages of 0.4.0 in the stores contain. Their version was raised
  // later, but the renderer was not built again.
  store: "e70a665d",
}

export type Target = { name: string; commit: string; dist: string }

// Asks for a build that keeps its songs in another project.
export const PROJECT_HEADER = "x-replay-project"
// the store version is minified
const PROJECT_IN_BUILD = /(FIREBASE_PROJECT_ID: |projectId:)"replay"/g

const run = (cwd: string, command: string, ...args: string[]) => {
  execFileSync(command, args, {
    cwd,
    stdio: ["ignore", process.stderr, process.stderr],
    env: {
      // The build needs values, the replay never reaches Firebase.
      FIREBASE_API_KEY: "replay",
      FIREBASE_AUTH_DOMAIN: "replay.invalid",
      FIREBASE_PROJECT_ID: "replay",
      FIREBASE_STORAGE_BUCKET: "replay",
      FIREBASE_MESSAGING_SENDER_ID: "0",
      FIREBASE_APP_ID: "replay",
      ...process.env,
    },
  })
}

const git = (root: string, ...args: string[]) =>
  execFileSync("git", args, { cwd: root, encoding: "utf8" }).trim()

const targetDir = (workDir: string, name: string) =>
  path.join(workDir, "targets", name)

export const findTarget = (workDir: string, name: string): Target | null => {
  const dir = targetDir(workDir, name)
  const commitFile = path.join(dir, "commit")
  return fs.existsSync(commitFile)
    ? {
        name,
        commit: fs.readFileSync(commitFile, "utf8").trim(),
        dist: path.join(dir, "dist"),
      }
    : null
}

export const listTargets = (workDir: string): Target[] => {
  const dir = path.join(workDir, "targets")
  const names = fs.existsSync(dir) ? fs.readdirSync(dir).sort() : []
  return [BASELINE, ...names.filter((n) => n !== BASELINE)].flatMap(
    (name) => findTarget(workDir, name) ?? [],
  )
}

export const buildTarget = (
  root: string,
  workDir: string,
  name: string,
  refOption?: string,
): Target => {
  const ref = refOption ?? TARGET_REFS[name]
  if (ref === undefined) {
    throw new Error(`"${name}" needs --ref <branch, tag or commit>`)
  }
  const commit = git(root, "rev-parse", "--verify", `${ref}^{commit}`)
  const existing = findTarget(workDir, name)
  if (existing?.commit === commit) {
    return existing
  }

  // A worktree of its own, so the current checkout is left alone.
  const worktree = path.join(workDir, "worktrees", name)
  if (fs.existsSync(worktree)) {
    git(worktree, "checkout", "--detach", "--force", commit)
  } else {
    git(root, "worktree", "prune")
    git(root, "worktree", "add", "--detach", worktree, commit)
  }
  if (fs.existsSync(path.join(worktree, "pnpm-lock.yaml"))) {
    run(worktree, "pnpm", "install", "--frozen-lockfile")
    run(worktree, "pnpm", "exec", "turbo", "build", "--ui=stream")
  } else {
    // versions from before the move to pnpm
    run(worktree, "npm", "ci")
    run(worktree, "npx", "turbo", "build", "--ui=stream")
  }

  const dir = targetDir(workDir, name)
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  fs.cpSync(path.join(worktree, "app/dist"), path.join(dir, "dist"), {
    recursive: true,
  })
  fs.writeFileSync(path.join(dir, "commit"), `${commit}\n`)
  return { name, commit, dist: path.join(dir, "dist") }
}

// the pages of the site and the files they are in, as in vercel.json
const PAGES = [
  { path: /^\/edit$/, file: "edit.html" },
  { path: /^\/(home|profile|(users|songs)\/[^/]+)$/, file: "community.html" },
]

const CONTENT_TYPES: Record<string, string> = {
  ".html": "text/html",
  ".js": "text/javascript",
  ".css": "text/css",
  ".svg": "image/svg+xml",
  ".json": "application/json",
  ".wasm": "application/wasm",
}

export const serveTarget = async (target: Target) => {
  const server = http.createServer((request, response) => {
    const { pathname } = new URL(request.url ?? "/", "http://localhost")
    const file = path.join(
      target.dist,
      PAGES.find((page) => page.path.test(pathname))?.file ??
        decodeURIComponent(pathname),
    )
    if (
      !file.startsWith(target.dist + path.sep) ||
      !fs.existsSync(file) ||
      !fs.statSync(file).isFile()
    ) {
      response.writeHead(404).end()
      return
    }
    response.writeHead(200, {
      "content-type":
        CONTENT_TYPES[path.extname(file)] ?? "application/octet-stream",
    })
    const project = request.headers[PROJECT_HEADER]
    if (project !== undefined && file.endsWith(".js")) {
      response.end(
        fs
          .readFileSync(file, "utf8")
          .replace(PROJECT_IN_BUILD, `$1"${project}"`),
      )
      return
    }
    fs.createReadStream(file).pipe(response)
  })
  await new Promise<void>((resolve) => {
    server.listen(0, "127.0.0.1", resolve)
  })
  const address = server.address()
  if (address === null || typeof address === "string") {
    throw new Error("the server has no port")
  }
  return {
    url: `http://127.0.0.1:${address.port}/edit`,
    close: () => {
      server.close()
      server.closeAllConnections()
    },
  }
}
