import { execFileSync } from "node:child_process"
import { appendFileSync, writeFileSync } from "node:fs"
import { chdir } from "node:process"
import { fileURLToPath } from "node:url"
import {
  bullets,
  changes,
  desktopNotes,
  git,
  locales,
  snapshot,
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
  const published = gh(
    "api",
    "--paginate",
    "repos/{owner}/{repo}/releases?per_page=100",
    "--jq",
    ".[] | select(.draft == false and .prerelease == false) | .tag_name",
  ).split("\n")
  if (!published.includes(target)) {
    const previous = earlier.find((tag) => published.includes(tag))
    const body = desktopNotes(baseline(previous), after)
    if (body) {
      writeFileSync("release-notes.md", body)
      gh(
        "release",
        "create",
        target,
        "--verify-tag",
        "--title",
        target,
        "--notes-file",
        "release-notes.md",
      )
      if (process.env.GITHUB_OUTPUT) {
        appendFileSync(process.env.GITHUB_OUTPUT, "changed=true\n")
      }
    }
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
    const text = bullets(items, lang)
    if (text.length > (platform === "mac" ? 4000 : 1500))
      throw Error("Shorten the " + lang + " release notes")
    notes[lang] = text
  }
  process.stdout.write(JSON.stringify(notes))
}
