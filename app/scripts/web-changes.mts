import { appendFileSync, readdirSync, readFileSync } from "node:fs"
import path from "node:path"
import { parseEntry, webHistory } from "../../changelog/entries.mjs"
import {
  bundle,
  changedNames,
  type Fingerprint,
  getFingerprintOfCommit,
} from "./compare-builds.mts"

// Include shared code and modules imported for their side effects. Unlike the
// desktop check, the whole browser build matters, including auth and connect.
export async function webFingerprint(root: string): Promise<Fingerprint> {
  const modules = await bundle(
    root,
    ["app/src/index.tsx", "app/src/auth/index.tsx", "app/src/auth/connect.tsx"],
    false,
    true,
  )
  const files: Fingerprint = new Map(
    [...modules].map(([name, code]) => [name, code.split("\n")]),
  )
  const dir = path.join(root, "changelog/entries")
  const records = readdirSync(dir).map((file) =>
    parseEntry(
      file.replace(/\.md$/, ""),
      readFileSync(path.join(dir, file), "utf8"),
    ),
  )
  files.set("app-changelog.json", [JSON.stringify(webHistory(records))])
  return files
}

if (import.meta.main) {
  const [base, head = "HEAD"] = process.argv.slice(2)
  const compare = (ref: string) =>
    getFingerprintOfCommit(ref, webFingerprint, [
      "app/src",
      "packages",
      "changelog/entries",
    ])
  let changed = true
  try {
    const names = changedNames(await compare(base), await compare(head))
    changed = names.length > 0
    console.log(
      changed ? "Web changes: " + names.join(", ") : "No web changes.",
    )
  } catch (error) {
    console.warn("Unable to compare web builds. Deploying as usual.", error)
  }
  if (process.env["GITHUB_OUTPUT"])
    appendFileSync(process.env["GITHUB_OUTPUT"], `changed=${changed}\n`)
}
