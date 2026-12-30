import { execFileSync } from "node:child_process"
import { readdirSync, readFileSync, writeFileSync } from "node:fs"
import { parseEntry, webHistory } from "./entries.mjs"

const records = readdirSync("changelog/entries").map((file) =>
  parseEntry(
    file.replace(/\.md$/, ""),
    readFileSync("changelog/entries/" + file, "utf8"),
  ),
)
const { entries, count } = webHistory(records)
execFileSync("pnpm", ["build:app"], {
  stdio: "inherit",
  // Every deploy changes the precached bundle, even without new notes.
  env: {
    ...process.env,
    SIGNAL_BUILD_TIME: String(Date.now()),
    SIGNAL_CHANGELOG_COUNT: String(count),
  },
})
// Write after Workbox builds the precache.
writeFileSync("dist/app-changelog.json", JSON.stringify({ entries }))
