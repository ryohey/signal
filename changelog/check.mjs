import { desktopImport, git, platforms, resolve, snapshot } from "./entries.mjs"
const base = process.argv[2]
if (base && !/^0+$/.test(base)) {
  const changed = git(
    "diff",
    "--name-only",
    "--no-renames",
    "--diff-filter=MDT",
    base,
    "HEAD",
    "--",
    "changelog/entries/",
    desktopImport,
  )
  if (changed)
    throw Error(
      "Existing entries are immutable. Append a correction instead:\n" +
        changed,
    )
}
const entries = snapshot("HEAD")
for (const platform of platforms) resolve(entries, platform)
