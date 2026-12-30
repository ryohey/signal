import { execFileSync } from "node:child_process"
import { appendFileSync, writeFileSync } from "node:fs"
import { chdir } from "node:process"
import { fileURLToPath } from "node:url"
import { publishNotes } from "./github.mjs"
import {
  changes,
  desktopNotes,
  git,
  locales,
  snapshot,
  storeNotes,
} from "./entries.mjs"

// Fastlane and msstore start inside electron/.
chdir(fileURLToPath(new URL("../", import.meta.url)))
const [platform, live] = process.argv.slice(2)
const target = "v" + process.env.VERSION
const version = /^v\d+\.\d+\.\d+$/
if (
  !version.test(target) ||
  git("rev-parse", target + "^{commit}") !== git("rev-parse", "HEAD")
) {
  throw Error("Check out the release tag first")
}
const after = snapshot(target)
const tags = git("tag", "--merged", target, "--sort=-version:refname")
  .split("\n")
  .filter((tag) => version.test(tag))
const earlier = tags.slice(tags.indexOf(target) + 1)
function baseline(tag) {
  if (!tag) return []
  if (!version.test(tag)) throw Error("Unexpected version " + tag)
  if (earlier.includes(tag)) return snapshot(tag)
  // Versions predating the first entry may have shipped without a git tag.
  const oldest = earlier.filter((t) => snapshot(t).length).at(-1) ?? target
  if (tag.localeCompare(oldest, "en", { numeric: true }) < 0) return []
  throw Error("No earlier release tag for " + tag)
}

if (platform === "github") {
  const gh = (...args) => execFileSync("gh", args, { encoding: "utf8" }).trim()
  const changed = publishNotes(gh, target, earlier, (previous) => {
    const body = desktopNotes(baseline(previous), after)
    if (!body) return
    writeFileSync("release-notes.md", body)
    return "release-notes.md"
  })
  if (changed && process.env.GITHUB_OUTPUT) {
    appendFileSync(process.env.GITHUB_OUTPUT, "changed=true\n")
  }
} else {
  if (!["mac", "windows"].includes(platform) || !live)
    throw Error("Supply a store and its live version")
  const before = baseline(live === "first" ? undefined : "v" + live)
  const items = changes(before, after, platform)
  if (!items.length)
    throw Error(
      "No user-visible changes for " +
        platform +
        ". Review the tag before submitting.",
    )
  const notes = {}
  for (const lang of locales) {
    notes[lang] = storeNotes(items, platform, lang)
  }
  process.stdout.write(JSON.stringify(notes))
}
