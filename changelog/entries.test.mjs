import { test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync, readdirSync } from "node:fs"
import {
  parseEntry,
  changes,
  desktopNotes,
  webWeeks,
  resolve,
  monday,
  bullets,
} from "./entries.mjs"

const common = {
  id: "20260101-all",
  platforms: ["web", "mac", "windows"],
  type: "feature",
  text: { en: "Play.", ja: "再生できます。" },
}
const web = { ...common, id: "20260102-web", platforms: ["web"] }
const mac = {
  ...common,
  id: "20260103-mac",
  platforms: ["mac"],
  text: { en: "Mac only." },
}
const fixed = {
  ...common,
  id: "20260203-wording",
  supersedes: common.id,
  text: { en: "Play a song." },
}
const revert = {
  id: "20260204-remove",
  platforms: common.platforms,
  retracts: fixed.id,
}

test("file names match entry IDs and the shipped examples are valid", () => {
  const folder = new URL("./entries/", import.meta.url)
  for (const file of readdirSync(folder))
    parseEntry(file.slice(0, -3), readFileSync(new URL(file, folder), "utf8"))
  assert.throws(() => parseEntry("20260229-bad", ""))
})
test("weekly groups are based on successful deployments, including UTC year boundaries", () => {
  assert.equal(monday("2027-01-03T23:59:59Z"), "2026-12-28")
  assert.deepEqual(webWeeks([], [mac], "2027-01-01"), [])
  const first = webWeeks([], [common], "2026-12-29")
  const second = webWeeks(first, [mac, common, web], "2027-01-03")
  assert.equal(second.length, 1)
  assert.deepEqual(
    second[0].items.map((i) => i.id),
    [common.id, web.id],
  )
  assert.deepEqual(webWeeks(second, [common, mac, web], "2027-01-04"), second)
  assert.deepEqual(
    webWeeks(first, [common, web], "2027-01-04").map((w) => w.week),
    ["2027-01-04", "2026-12-28"],
  )
})
test("stores have separate baselines and shared GitHub changes appear once per language", () => {
  const all = [web, common, mac]
  assert.equal(changes([common], all, "mac").length, 1)
  assert.equal(changes([], all, "windows").length, 1)
  assert.equal(changes([common], all, "windows").length, 0)
  const body = desktopNotes([], all)
  assert.equal(body.match(/再生できます。/g).length, 1)
  assert.match(body, /\(macOS\) Mac only/)
  assert.equal(desktopNotes([], [web]), "")
})
test("corrections keep their place and retractions suppress unshipped changes", () => {
  const old = webWeeks([], [common], "2026-11-30")
  const corrected = webWeeks(old, [fixed, common], "2026-12-30")
  assert.equal(corrected.length, 1)
  assert.equal(corrected[0].items[0].text.en, fixed.text.en)
  const all = [common, fixed, revert]
  assert.deepEqual(webWeeks(corrected, all, "2027-01-01"), corrected)
  assert.deepEqual(webWeeks([], all, "2027-01-01"), [])
  assert.equal(desktopNotes([common], [common, fixed]), "")
  assert.equal(desktopNotes([], all), "")
})
test("references reject cycles, competing successors and missing targets", () => {
  assert.throws(() => resolve([fixed], "web"))
  assert.throws(() =>
    resolve([common, fixed, { ...fixed, id: "other" }], "web"),
  )
  assert.throws(() =>
    resolve([fixed, { ...common, supersedes: fixed.id }], "web"),
  )
})
test("Web, GitHub and store notes preserve the sentences from each PR", () => {
  const second = {
    ...common,
    id: "20260104-next",
    type: "fix",
    text: {
      ja: "再生中の音切れを修正しました。",
      en: "Fixed dropouts during playback.",
    },
  }
  const entries = [second, common]
  const expected = [common.text.ja, second.text.ja]
  const [week] = webWeeks([], entries, "2026-01-05")
  assert.deepEqual(
    week.items.map((item) => item.text.ja),
    expected,
  )
  const list = expected.map((line) => "- " + line).join("\n")
  for (const platform of ["mac", "windows"]) {
    assert.equal(bullets(changes([], entries, platform), "ja"), list)
  }
  const release = desktopNotes([], entries)
  assert.ok(release.includes("## 日本語\n\n" + list))
  assert.ok(
    release.endsWith("<!-- signal-entries: 20260101-all 20260104-next -->"),
  )
})
