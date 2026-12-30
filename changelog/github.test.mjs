import assert from "node:assert/strict"
import { test } from "node:test"
import { publishNotes } from "./github.mjs"

const target = "v0.6.0"
const current = { tag_name: target, draft: false, prerelease: false }

function run(releases, body = "", file = "notes.md") {
  const writes = []
  const gh = (...args) => {
    if (args[0] === "api")
      return releases.map((r) => JSON.stringify(r)).join("\n")
    if (args[1] === "view") return body
    writes.push(args)
  }
  let baseline
  const changed = publishNotes(gh, target, ["v0.5.0", "v0.4.0"], (previous) => {
    baseline = previous
    return file
  })
  return { changed, writes, baseline }
}

test("a new tag creates a release with the reviewed notes", () => {
  const { changed, writes } = run([])
  assert.equal(changed, true)
  assert.deepEqual(writes, [
    [
      "release",
      "create",
      target,
      "--verify-tag",
      "--title",
      target,
      "--notes-file",
      "notes.md",
    ],
  ])
})

test("fill a blank published release and request a site rebuild", () => {
  const result = run([
    current,
    { ...current, tag_name: "v0.5.0", prerelease: true },
    { ...current, tag_name: "v0.4.0" },
  ])
  assert.equal(result.baseline, "v0.4.0")
  assert.equal(result.changed, true)
  assert.deepEqual(result.writes, [
    ["release", "edit", target, "--notes-file", "notes.md"],
  ])
})

test("leave existing text, drafts, prereleases and empty changes alone", () => {
  for (const result of [
    run([current], "Existing notes"),
    run([{ ...current, draft: true }]),
    run([{ ...current, prerelease: true }]),
    run([current], "", null),
    run([], "", null),
  ]) {
    assert.equal(result.changed, false)
    assert.deepEqual(result.writes, [])
  }
})
