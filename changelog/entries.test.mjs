import { test } from "node:test"
import assert from "node:assert/strict"
import { readFileSync, readdirSync } from "node:fs"
import {
  parseEntry,
  includeDesktopImport,
  storeNotes,
  changes,
  desktopNotes,
  webEntries,
  webHistory,
  resolve,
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
test("Web exposes flat dated entries and excludes Desktop-only changes", () => {
  assert.deepEqual(webEntries([mac]), [])
  const items = webEntries([mac, web, common])
  assert.deepEqual(items, [
    { id: common.id, date: "2026-01-01", type: common.type, text: common.text },
    { id: web.id, date: "2026-01-02", type: web.type, text: web.text },
  ])
  assert.deepEqual(webEntries([common, web, mac]), items)
})
test("historical Web notes stay out of new notices, desktop releases and store drafts", () => {
  const source = `---
id: 20200101-original
platforms: [web]
sources: [commit]
type: feature
backfill: true
---
## en

Play a note.

## ja

音を鳴らせます。`
  const original = parseEntry("20200101-original", source)
  const records = [
    original,
    web,
    { ...fixed, platforms: ["web"], supersedes: original.id },
  ]
  const { entries, count } = webHistory(records)
  assert.equal(count, 1)
  assert.equal(entries.length, 2)
  assert.equal(entries[0].date, "2020-01-01")
  assert.equal(entries[0].text.en, fixed.text.en)
  assert.equal(desktopNotes([], records), "")
  for (const store of ["mac", "windows"]) {
    assert.deepEqual(changes([], records, store), [])
    assert.throws(() =>
      parseEntry(original.id, source.replace("[web]", "[web, " + store + "]")),
    )
  }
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
  const corrected = webEntries([fixed, common])
  assert.equal(corrected.length, 1)
  assert.equal(corrected[0].date, "2026-01-01")
  assert.equal(corrected[0].id, common.id)
  assert.equal(corrected[0].text.en, fixed.text.en)
  assert.deepEqual(webEntries([common, fixed, revert]), [])
  assert.equal(desktopNotes([common], [common, fixed]), "")
  assert.equal(desktopNotes([], [common, fixed, revert]), "")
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
  assert.deepEqual(
    webEntries(entries).map((item) => item.text.ja),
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

test("shared by default, scoped only for explicit exceptions", () => {
  const source = `---
id: 20260101-all
type: feature
sources: ["#123"]
---
## ja

再生できます。

## en

Play.`
  const entry = parseEntry(common.id, source)
  assert.deepEqual(entry.platforms, common.platforms)
  for (const platform of common.platforms) {
    assert.equal(changes([], [entry], platform).length, 1)
    assert.deepEqual(changes([entry], [entry], platform), [])
  }
  for (const invalid of ["[]", "null", "[desktop]", "[mac, mac]"]) {
    assert.throws(() =>
      parseEntry(
        common.id,
        source.replace("type:", "platforms: " + invalid + "\ntype:"),
      ),
    )
  }
})

test("only selected historical originals reach desktop, once, without a Web notification", () => {
  const original = { ...web, backfill: true }
  const other = { ...original, id: "20260103-unrelated" }
  const before = [original, other]
  const after = includeDesktopImport(before, [original.id])
  assert.deepEqual(webHistory(after), webHistory(before))
  for (const platform of ["mac", "windows"]) {
    assert.deepEqual(
      changes(before, after, platform).map((e) => e.id),
      [original.id],
    )
    assert.deepEqual(changes(after, after, platform), [])
  }
  assert.throws(() => includeDesktopImport(before, ["unknown"]))
  assert.throws(() => includeDesktopImport(before, [original.id, original.id]))
  assert.throws(() => includeDesktopImport([web], [web.id]))
})

test("only overflowing store translations get a whole-bullet excerpt", () => {
  const exact = {
    ...common,
    text: { en: "A".repeat(1498), ja: "再生できます。" },
  }
  assert.equal(storeNotes([exact], "windows", "en"), bullets([exact], "en"))
  const items = [common, exact]
  assert.equal(storeNotes(items, "mac", "en"), bullets(items, "en"))
  assert.equal(storeNotes(items, "windows", "ja"), bullets(items, "ja"))
  assert.equal(
    storeNotes(items, "windows", "en"),
    "- Play.\n\nAll desktop updates\nhttps://signalmidi.app/changelog/desktop",
  )
  const many = Array(600).fill(common)
  for (const [store, limit] of [
    ["mac", 4000],
    ["windows", 1500],
  ]) {
    const result = storeNotes(many, store, "zh-Hant")
    assert.ok(result.length <= limit)
    assert.ok(
      result.endsWith("https://signalmidi.app/zh-hant/changelog/desktop"),
    )
    assert.ok(
      result
        .split("\n\n")[0]
        .split("\n")
        .every((line) => line === "- Play."),
    )
  }
  assert.throws(() => storeNotes([exact, common], "windows", "en"))
})
