// A tag pushed from GitHub's release form can already have a published release.
export function publishNotes(gh, target, earlier, writeNotes) {
  const releases = gh(
    "api",
    "--paginate",
    "repos/{owner}/{repo}/releases?per_page=100",
    "--jq",
    ".[] | {tag_name, draft, prerelease} | @json",
  )
    .split("\n")
    .filter(Boolean)
    .map((line) => JSON.parse(line))
  const stable = (r) => !r.draft && !r.prerelease
  const current = releases.find((r) => r.tag_name === target)
  if (current && !stable(current)) return false
  const published = new Set(releases.filter(stable).map((r) => r.tag_name))
  const file = writeNotes(earlier.find((tag) => published.has(tag)))
  if (!file) return false

  if (current) {
    // Check just before writing. Preserve a custom description or a prior run.
    const body = gh(
      "release",
      "view",
      target,
      "--json",
      "body",
      "--jq",
      '.body // ""',
    )
    if (body.trim()) return false
    gh("release", "edit", target, "--notes-file", file)
  } else {
    gh(
      "release",
      "create",
      target,
      "--verify-tag",
      "--title",
      target,
      "--notes-file",
      file,
    )
  }
  return true
}
