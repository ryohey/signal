import { execFileSync } from "node:child_process"
import {
  appendFileSync,
  readdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs"
import { parseEntry, webWeeks } from "./entries.mjs"

const url = "https://signalmidi.app/edit-changelog.json"
let previous = []
if (
  process.env.GITHUB_EVENT_NAME === "push" ||
  process.env.VERCEL_ENV === "production"
) {
  const response = await fetch(url, {
    cache: "no-store",
    signal: AbortSignal.timeout(15000),
  })
  if (response.ok) previous = (await response.json()).weeks
  else if (response.status !== 404)
    throw Error("Could not load Web history: " + response.status)
}
const entries = readdirSync("changelog/entries").map((file) =>
  parseEntry(
    file.replace(/\.md$/, ""),
    readFileSync("changelog/entries/" + file, "utf8"),
  ),
)
const weeks = webWeeks(previous, entries, new Date())
execFileSync("pnpm", ["build:app"], {
  stdio: "inherit",
  env: { ...process.env, SIGNAL_RELEASE_WEEK: weeks[0]?.week ?? "" },
})
// Write after Workbox builds the precache.
writeFileSync("dist/edit-changelog.json", JSON.stringify({ weeks }))
if (
  process.env.GITHUB_OUTPUT &&
  JSON.stringify(weeks) !== JSON.stringify(previous)
) {
  appendFileSync(process.env.GITHUB_OUTPUT, "changed=true\n")
}
